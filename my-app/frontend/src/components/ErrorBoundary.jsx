import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) return <section className="panel app-error" role="alert"><h1>Unable to display this page</h1><p>Refresh once. The application encountered an unexpected error.</p>{import.meta.env.DEV && <pre>{this.state.error.message}</pre>}</section>;
    return this.props.children;
  }
}
