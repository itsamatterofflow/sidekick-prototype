// Not in Figma: app-level error boundary. Props: children.
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="page" role="alert">
        <h1 className="page__title">Something went wrong</h1>
        <p>Reload the page, or use Reset demo in the Demo panel if the data looks broken.</p>
      </main>
    );
  }
}
