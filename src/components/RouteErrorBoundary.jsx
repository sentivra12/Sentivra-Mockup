import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from '@/i18n/useTranslation';
import { Button } from '@/components/ui/button';

/**
 * Route-level error boundary with "Try again" button
 * Resets on navigation to prevent stale error state
 */
class RouteErrorBoundaryInner extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorKey: 0 };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error });
    console.error('[RouteErrorBoundary]', error, errorInfo);
  }

  handleTryAgain = () => {
    // Re-mount the route by incrementing key
    this.setState(prev => ({ 
      hasError: false, 
      error: null,
      errorKey: prev.errorKey + 1 
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <RouteErrorScreen 
          error={this.state.error}
          onTryAgain={this.handleTryAgain}
        />
      );
    }

    // Pass errorKey to children to force re-mount
    return <div key={this.state.errorKey}>{this.props.children}</div>;
  }
}

function RouteErrorScreen({ error, onTryAgain }) {
  const { t, language } = useTranslation();
  const isRTL = language === 'ar';

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8 pt-32" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-md w-full text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-accent/10 dark:bg-brand-accent/5 rounded-full mb-4">
          <svg className="w-8 h-8 text-brand-accent dark:text-brand-accent-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        
        <h2 className="text-xl font-semibold text-primary-deep dark:text-white mb-2">
          {language === 'ar' ? 'حدث خطأ في هذا القسم' : 'This section encountered an error'}
        </h2>
        
        <p className="text-text-muted mb-6">
          {language === 'ar' ? 'حاول إعادة تحميل هذا القسم' : 'Try reloading this section'}
        </p>

        {import.meta.env.DEV && error && (
          <details className="mb-4 text-xs text-left text-text-muted bg-surface border border-border p-3 rounded">
            <summary className="cursor-pointer font-semibold mb-1">Error Details (Dev Only)</summary>
            <pre className="overflow-auto">{error.toString()}</pre>
          </details>
        )}

        <div className={`flex gap-3 justify-center ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Button
            onClick={onTryAgain}
            variant="default"
            size="lg"
          >
            {language === 'ar' ? 'حاول مرة أخرى' : 'Try Again'}
          </Button>
          
          <Button
            onClick={() => window.location.href = '/'}
            variant="outline"
            size="lg"
          >
            {language === 'ar' ? 'الصفحة الرئيسية' : 'Go Home'}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Wrapper that resets boundary on route change
 */
export function RouteErrorBoundary({ children }) {
  const location = useLocation();
  const [locationKey, setLocationKey] = useState(location.key);

  useEffect(() => {
    // Reset boundary on navigation
    setLocationKey(location.key);
  }, [location]);

  return (
    <RouteErrorBoundaryInner key={locationKey}>
      {children}
    </RouteErrorBoundaryInner>
  );
}
