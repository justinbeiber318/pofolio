import { beforeEach, describe, expect, it } from 'vitest';
import { qualityFromUrl, renderTier, useSettings } from './settings';

describe('settings', () => {
  beforeEach(() => useSettings.setState({ locale: null }));

  it('mới vào thì chưa có ngôn ngữ, phải chọn trước', () => {
    expect(useSettings.getState().locale).toBeNull();
  });

  it('chọn và đổi ngôn ngữ', () => {
    useSettings.getState().chooseLocale('en');
    expect(useSettings.getState().locale).toBe('en');
    useSettings.getState().chooseLocale('vi');
    expect(useSettings.getState().locale).toBe('vi');
  });
});

describe('settings: chất lượng và âm thanh', () => {
  beforeEach(() => useSettings.setState({ quality: 'auto', slowDevice: false, sound: false }));

  it('tự động: mức cao, máy chậm thì xuống thấp và giữ nguyên', () => {
    expect(renderTier(useSettings.getState())).toBe('high');
    useSettings.getState().markSlow();
    expect(renderTier(useSettings.getState())).toBe('low');
  });

  it('chọn Cao thì máy chậm vẫn giữ cao; chọn Thấp thì luôn thấp', () => {
    useSettings.getState().markSlow();
    useSettings.getState().cycleQuality();
    expect(useSettings.getState().quality).toBe('high');
    expect(renderTier(useSettings.getState())).toBe('high');
    useSettings.getState().cycleQuality();
    expect(renderTier(useSettings.getState())).toBe('low');
    useSettings.getState().cycleQuality();
    expect(useSettings.getState().quality).toBe('auto');
  });

  it('đọc mức chọn sẵn trên địa chỉ, giá trị lạ thì là tự động', () => {
    expect(qualityFromUrl('?quality=low')).toBe('low');
    expect(qualityFromUrl('?stats&quality=high')).toBe('high');
    expect(qualityFromUrl('?quality=ultra')).toBe('auto');
    expect(qualityFromUrl('')).toBe('auto');
  });

  it('âm thanh bật tắt được', () => {
    expect(useSettings.getState().sound).toBe(false);
    useSettings.getState().toggleSound();
    expect(useSettings.getState().sound).toBe(true);
  });

  it('vào trang thì âm thanh bật sẵn (Huy quyết định 24/12/2026)', () => {
    expect(useSettings.getInitialState().sound).toBe(true);
  });
});
