import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FCF7F6] text-[#24161A] flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-white border border-[#EBDCD9] rounded-xl p-8 space-y-4">
            <h1 className="font-serif text-3xl font-medium">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-sm text-[#6E545A]">
              يرجى إعادة تحميل الصفحة لمواصلة تصفح متجر EUROLYA.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#8E3B56] hover:bg-[#722D44] rounded-md"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
