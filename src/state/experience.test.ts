import { beforeEach, describe, expect, it } from 'vitest';
import { canMove, resetExperience, useExperience } from './experience';

const state = () => useExperience.getState();

describe('experience', () => {
  beforeEach(resetExperience);

  it('bắt đầu ngoài cửa, chưa đi được', () => {
    expect(state().mode).toBe('outside');
    expect(canMove(state().mode)).toBe(false);
  });

  it('mở cửa thì vào explore, đi được, cửa mở luôn', () => {
    state().openDoor();
    expect(state().mode).toBe('explore');
    expect(state().doorOpen).toBe(true);
    expect(canMove(state().mode)).toBe(true);
  });

  it('menu đóng lại thì về đúng trạng thái trước', () => {
    state().openMenu('pause');
    state().closeMenu();
    expect(state().mode).toBe('outside');

    state().openDoor();
    state().openMenu('pause');
    expect(canMove(state().mode)).toBe(false);
    state().closeMenu();
    expect(state().mode).toBe('explore');
  });

  it('Esc chỉ đóng lớp trên cùng: trợ giúp mở từ tạm dừng thì quay lại tạm dừng', () => {
    state().openDoor();
    state().openMenu('pause');
    state().showHelp();
    expect(state().menuPanel).toBe('help');
    state().closeTop();
    expect(state().mode).toBe('menu');
    expect(state().menuPanel).toBe('pause');
    state().closeTop();
    expect(state().mode).toBe('explore');
  });

  it('trợ giúp mở thẳng bằng H thì Esc đóng hẳn', () => {
    state().openDoor();
    state().showHelp();
    expect(state().mode).toBe('menu');
    state().closeTop();
    expect(state().mode).toBe('explore');
  });

  it('mở menu hai lần không làm mất trạng thái trước', () => {
    state().openDoor();
    state().openMenu('pause');
    state().openMenu('help');
    state().closeMenu();
    expect(state().mode).toBe('explore');
  });

  it('mở cửa lần nữa khi đang ở trong không đổi gì', () => {
    state().openDoor();
    state().openMenu('pause');
    state().openDoor();
    expect(state().mode).toBe('menu');
  });
});

describe('experience: chế độ xem', () => {
  beforeEach(resetExperience);

  it('chỉ vào được chế độ xem khi đang đi lại', () => {
    state().enterView('robot');
    expect(state().mode).toBe('outside');
    state().openDoor();
    state().enterView('robot');
    expect(state().mode).toBe('robotView');
    expect(canMove(state().mode)).toBe(false);
    expect(state().visited.robot).toBe(true);
    expect(state().visited.screen).toBe(false);
  });

  it('vào xem thì bỏ vật đang nhìn; ra thì về explore', () => {
    state().openDoor();
    state().setFocus('screen');
    state().enterView('screen');
    expect(state().focus).toBeNull();
    state().exitView();
    expect(state().mode).toBe('explore');
  });

  it('Esc (closeTop) khi đang xem thì ra ngoài', () => {
    state().openDoor();
    state().enterView('screen');
    state().closeTop();
    expect(state().mode).toBe('explore');
  });

  it('mở trợ giúp khi đang xem, đóng thì về lại chế độ xem', () => {
    state().openDoor();
    state().enterView('robot');
    state().showHelp();
    expect(state().mode).toBe('menu');
    state().closeTop();
    expect(state().mode).toBe('robotView');
  });

  it('vào ra liên tục 10 lần vẫn đúng trạng thái', () => {
    state().openDoor();
    for (let i = 0; i < 10; i++) {
      state().enterView(i % 2 ? 'robot' : 'screen');
      state().exitView();
    }
    expect(state().mode).toBe('explore');
    expect(state().visited).toEqual({ robot: true, screen: true });
  });

  it('setFocus chỉ đổi khi giá trị khác', () => {
    const before = useExperience.getState();
    state().setFocus(null);
    expect(useExperience.getState()).toBe(before);
  });
});

describe('experience: rã robot luân phiên', () => {
  beforeEach(resetExperience);
  const toRobotView = () => {
    state().openDoor();
    state().enterView('robot');
  };

  it('chỉ rã được khi đang xem bàn robotics', () => {
    state().openDoor();
    state().burstNext();
    expect(state().burstRobot).toBeNull();
    state().enterView('screen');
    state().burstNext();
    expect(state().burstRobot).toBeNull();
  });

  it('mỗi lần nhấn rã một con khác, quay vòng đủ ba con', () => {
    toRobotView();
    const order: (string | null)[] = [];
    for (let i = 0; i < 4; i++) {
      state().burstNext();
      order.push(state().burstRobot);
      state().reassemble();
    }
    expect(order).toEqual(['sensor_car', 'brick_rover', 'leg_bot', 'sensor_car']);
  });

  it('Esc khi đang rã thì ráp lại trước, Esc lần nữa mới ra ngoài', () => {
    toRobotView();
    state().burstNext();
    state().closeTop();
    expect(state().burstRobot).toBeNull();
    expect(state().mode).toBe('robotView');
    state().closeTop();
    expect(state().mode).toBe('explore');
  });

  it('ra khỏi chế độ xem bằng nút Quay lại thì robot ráp lại', () => {
    toRobotView();
    state().burstNext();
    state().exitView();
    expect(state().burstRobot).toBeNull();
  });

  it('mở trợ giúp khi đang rã: đóng lại vẫn đang rã', () => {
    toRobotView();
    state().burstNext();
    state().showHelp();
    state().closeTop();
    expect(state().mode).toBe('robotView');
    expect(state().burstRobot).toBe('sensor_car');
  });
});

describe('experience: màn hình lớn và rã dự án', () => {
  beforeEach(resetExperience);
  const toScreen = () => {
    state().openDoor();
    state().enterView('screen');
  };

  it('chuyển slide chỉ khi đang xem màn hình', () => {
    state().openDoor();
    state().changeSlide(1);
    expect(state().slideIndex).toBe(0);
    state().enterView('screen');
    state().changeSlide(1);
    state().changeSlide(1);
    state().changeSlide(-1);
    expect(state().slideIndex).toBe(1);
  });

  it('rã dự án từ màn hình; Esc ráp lại về màn hình, Esc lần nữa mới ra ngoài', () => {
    toScreen();
    state().burstProject();
    expect(state().mode).toBe('webBurst');
    expect(canMove(state().mode)).toBe(false);
    state().closeTop();
    expect(state().mode).toBe('screenView');
    state().closeTop();
    expect(state().mode).toBe('explore');
  });

  it('đang rã dự án thì không chuyển slide; bấm Quay lại thì ra ngoài luôn', () => {
    toScreen();
    state().burstProject();
    state().changeSlide(1);
    expect(state().slideIndex).toBe(0);
    state().exitView();
    expect(state().mode).toBe('explore');
  });

  it('mở trợ giúp khi đang rã dự án, đóng lại vẫn đang rã', () => {
    toScreen();
    state().burstProject();
    state().showHelp();
    state().closeTop();
    expect(state().mode).toBe('webBurst');
  });
});


describe('experience: Huy dẫn đường và đi theo', () => {
  beforeEach(() => {
    resetExperience();
    state().openDoor();
  });

  const burstAll = () => {
    state().enterView('robot');
    for (let i = 0; i < 3; i++) state().burstNext();
    state().exitView();
  };

  it('chưa rã đủ ba robot thì chưa dẫn sang màn hình', () => {
    state().guideToScreen();
    expect(state().guideTo).toBe('robot');
    burstAll();
    state().guideToScreen();
    expect(state().guideTo).toBe('screen');
  });

  it('người xem sang màn hình trước: Huy đi theo; thôi đi theo thì về chặng bàn robotics', () => {
    state().followToScreen();
    expect(state().guideFollow).toBe(true);
    expect(state().guideTo).toBe('screen');
    state().stopFollow();
    expect(state().guideFollow).toBe(false);
    expect(state().guideTo).toBe('robot');
  });

  it('đang đi theo mà vào bàn robotics thì thôi đi theo', () => {
    state().followToScreen();
    state().enterView('robot');
    expect(state().guideFollow).toBe(false);
    expect(state().guideTo).toBe('robot');
  });

  it('đã rã đủ ba robot (Huy dẫn sang màn hình rồi) thì không còn đi theo', () => {
    burstAll();
    state().followToScreen();
    expect(state().guideFollow).toBe(false);
    state().guideToScreen();
    state().followToScreen();
    expect(state().guideFollow).toBe(false);
    expect(state().guideTo).toBe('screen');
  });
});
