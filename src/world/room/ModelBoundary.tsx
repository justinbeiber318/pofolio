import { Component, type ReactNode } from 'react';

type Props = { fallback: ReactNode; children: ReactNode };
type State = { failed: boolean };

/** File mô hình hỏng hoặc thiếu thì vẽ bản thay thế, không làm sập cả phòng. */
export class ModelBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    console.warn('Không tải được mô hình phòng, dùng phòng khối xám.', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
