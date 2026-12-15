/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';


test('renders correctly', async () => {
  jest.useFakeTimers();
  const App = require('../App').default;
  let app: ReactTestRenderer.ReactTestRenderer;
  try {
    await ReactTestRenderer.act(async () => {
      app = ReactTestRenderer.create(<App />);
    });
    expect(app!.toJSON()).toBeTruthy();
    await ReactTestRenderer.act(async () => app.unmount());
  } finally {
    jest.clearAllTimers();
    jest.useRealTimers();
  }
});
