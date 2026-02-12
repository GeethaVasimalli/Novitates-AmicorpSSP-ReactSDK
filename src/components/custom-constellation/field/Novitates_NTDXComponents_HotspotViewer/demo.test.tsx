// import { expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { composeStories } from '@storybook/react';
import '@testing-library/jest-dom';

import * as DemoStories from './demo.stories';

const { BaseNovitatesNtdxComponentsHotspotViewer } = composeStories(DemoStories);

test('renders NovitatesNtdxComponentsHotspotViewer', async () => {
  render(<BaseNovitatesNtdxComponentsHotspotViewer />);
  const wrapper = await screen.findByTestId('hotspot-viewer-12345678');
  expect(wrapper).toBeInTheDocument();
  expect(await screen.findByText(/Hover over highlighted areas to see item details/i)).toBeVisible();
});
