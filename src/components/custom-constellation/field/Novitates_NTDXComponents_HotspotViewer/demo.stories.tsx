/* eslint-disable react/jsx-no-useless-fragment */
import type { Meta, StoryObj } from '@storybook/react';

import NovitatesNtdxComponentsHotspotViewer from './index';
import { stateProps, configProps } from './mock';
import { capitalize } from 'lodash';

/** Mock data for hotspot detail modal (used when modalDataPageName is set) */
export const mockDetailModalData = [
  {
    pyGUID: '00f382e8-9113-4078-86a4-46dfe46513b7',
    name: 'Australia',
    code: 'AU',
    imageURL: 'https://flagcdn.com/au.svg',
    population: 24450561,
    description: 'Australia is the smallest continent in the world.',
    actionLabel: 'Explore Services',
    capital: 'Canberra'
  },
  {
    pyGUID: '9ed1fb5e-3697-4809-9186-0d682290e482',
    name: 'India',
    code: 'IN',
    imageURL: 'https://flagcdn.com/in.svg',
    population: 1400000000,
    description: "India is second most populated county in the world. It's part of Asia continent which is the largest continent in the world.",
    actionLabel: 'Explore Services',
    capital: 'New Delhi'
  }
];

const MODAL_DATA_PAGE_NAME = 'D_HotspotDetail';

// Mock configuration data based on user's reference JSON
const mockConfigurationData = {
  ImageSize: '7001x4001',
  ImageSource: 'https://res.cloudinary.com/dnut6tij7/image/upload/v1770621845/WorldMap_wybb5p.jpg',
  ImageType: 'External URL',
  LinkedProductID: 'Image001',
  Name: 'World Map',
  Items: [
    {
      Height: '106.427',
      ItemID: '2',
      ItemName: 'Australia',
      Mode: 'M',
      pyGUID: '208323ed-19cd-48a6-9612-1eea3e064330',
      SourceID: '00f382e8-9113-4078-86a4-46dfe46513b7',
      Status: 'Active',
      Width: '106.427',
      X: '5310.588',
      Y: '2994.566'
    },
    {
      Height: '79.82',
      ItemID: '1',
      ItemName: 'India',
      Mode: 'M',
      pyGUID: '9ed1fb5e-3697-4809-9186-0d682290e482',
      SourceID: '00f382e8-9113-4078-86a4-46dfe46513b7',
      Status: 'Active',
      Width: '93.081',
      X: '4452.915',
      Y: '2296.137'
    }
  ]
};

// Mock PCore for Storybook
const mockPCore = {
  getDataPageUtils: () => ({
    getPageDataAsync: async (
      dataPageName: string,
      context: string,
      parameters: Record<string, unknown>,
      paging: { pageNumber: number; pageSize: number },
      query?: {
        select?: Array<{ field: string }>;
        useExtendedTimeout?: boolean;
      }
    ) => {
      console.log('Mock getPageDataAsync called:', {
        dataPageName,
        context,
        parameters,
        paging,
        query
      });

      // Modal detail data page: return detail for hotspot by Name (hotspot name)
      if (dataPageName === MODAL_DATA_PAGE_NAME) {
        const nameParam = (parameters?.Name ?? parameters?.name) as string | undefined;
        const entry = mockDetailModalData.find((d: any) => (d.name && d.name === nameParam) || (d.Name && d.Name === nameParam));
        const response: any = entry ? { data: entry } : { data: null };
        console.log('Mock returning modal detail:', { dataPageName, parameters: { Name: nameParam }, entry });
        return response;
      }

      // Configuration data page: by Key (ImageSource)
      if (parameters?.Key) {
        const selectFields = query?.select?.map(s => s.field) || [];
        const includeItems = selectFields.includes('Items') || selectFields.length === 0;
        const response: any = {
          data: {
            ImageSize: mockConfigurationData.ImageSize,
            ImageSource: mockConfigurationData.ImageSource,
            ImageType: mockConfigurationData.ImageType,
            LinkedProductID: mockConfigurationData.LinkedProductID,
            Name: mockConfigurationData.Name,
            ...(includeItems && { Items: mockConfigurationData.Items })
          }
        };
        console.log('Mock returning configuration data:', response);
        return response;
      }

      return {
        data: null,
        pyStatusMessage: 'No configuration found'
      };
    },
    getDataAsync: async (
      dataPageName: string,
      context: string,
      parameters: Record<string, unknown>,
      paging: { pageNumber: number; pageSize: number },
      query?: {
        select?: Array<{ field: string }>;
        useExtendedTimeout?: boolean;
      }
    ) => {
      // Fallback to getPageDataAsync behavior
      return mockPCore.getDataPageUtils().getPageDataAsync(dataPageName, context, parameters, paging, query);
    }
  })
};

// Set up mock PCore globally for Storybook
if (typeof window !== 'undefined') {
  (window as any).PCore = mockPCore;
  console.log('Mock PCore set up for Storybook');
}

const meta: Meta<typeof NovitatesNtdxComponentsHotspotViewer> = {
  title: 'NovitatesNtdxComponentsHotspotViewer',
  component: NovitatesNtdxComponentsHotspotViewer,
  excludeStories: /.*Data$/,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Hotspot Viewer component that displays an image with interactive hotspots. The component fetches configuration data from a Pega data page based on the image URL and displays selectable hotspots with popovers.'
      }
    }
  },
  argTypes: {
    dataPageName: {
      control: 'text',
      description: 'Data page name to fetch configuration source and items'
    },
    modalDataPageName: {
      control: 'text',
      description: 'Data page name to fetch detail/modal data for each hotspot on hover (getPageDataAsync)'
    }
  }
};

export default meta;
type Story = StoryObj<typeof NovitatesNtdxComponentsHotspotViewer>;

export const BaseNovitatesNtdxComponentsHotspotViewer: Story = (args: any) => {
  const props = {
    value: args.value || configProps.value,
    hasSuggestions: configProps.hasSuggestions,
    getPConnect: () => {
      return {
        getStateProps: () => {
          return stateProps;
        },
        getActionsApi: () => {
          return {
            updateFieldValue: () => {
              /* nothing */
            },
            triggerFieldChange: () => {
              /* nothing */
            }
          };
        },
        ignoreSuggestion: () => {
          /* nothing */
        },
        acceptSuggestion: () => {
          /* nothing */
        },
        setInheritedProps: () => {
          /* nothing */
        },
        resolveConfigProps: () => {
          /* nothing */
        }
      };
    },
    ...args
  };

  return (
    <>
      <NovitatesNtdxComponentsHotspotViewer {...props} />
    </>
  );
};

BaseNovitatesNtdxComponentsHotspotViewer.args = {
  dataPageName: 'D_ConfigurationSource',
  modalDataPageName: MODAL_DATA_PAGE_NAME
};
BaseNovitatesNtdxComponentsHotspotViewer.decorators = [
  Story => {
    if (typeof window !== 'undefined') {
      (window as any).PCore = mockPCore;
    }
    return <Story />;
  }
];

// Story with world map image and hotspots (simple popover, no modal data page)
export const CarImageWithHotspots: Story = {
  ...BaseNovitatesNtdxComponentsHotspotViewer,
  args: {
    ...BaseNovitatesNtdxComponentsHotspotViewer.args,
    dataPageName: 'D_ConfigurationSource'
  },
  parameters: {
    docs: {
      description: {
        story:
          'Example with car parts image showing two hotspots. Hover over the highlighted areas to see popovers with item names and checkboxes. Click on hotspots or use checkboxes to select items.'
      }
    }
  },
  decorators: [
    Story => {
      if (typeof window !== 'undefined') {
        (window as any).PCore = mockPCore;
      }
      return <Story />;
    }
  ]
};

// Story with modal detail on hover (modalDataPageName set – uses mockDetailModalData)
export const WithDetailModal: Story = {
  ...BaseNovitatesNtdxComponentsHotspotViewer,
  args: {
    ...BaseNovitatesNtdxComponentsHotspotViewer.args,
    dataPageName: 'D_ConfigurationSource',
    modalDataPageName: MODAL_DATA_PAGE_NAME
  },
  parameters: {
    docs: {
      description: {
        story:
          'Hover over a hotspot to see the detail modal. Modal data is fetched from the configured modal data page (getPageDataAsync) per hotspot. Uses mockDetailModalData in Storybook.'
      }
    }
  },
  decorators: [
    Story => {
      if (typeof window !== 'undefined') {
        (window as any).PCore = mockPCore;
      }
      return <Story />;
    }
  ]
};

// Story in edit mode (shows URL input)
export const EditMode: Story = {
  ...BaseNovitatesNtdxComponentsHotspotViewer,
  args: {
    ...BaseNovitatesNtdxComponentsHotspotViewer.args
  },
  parameters: {
    docs: {
      description: {
        story: 'Edit mode showing URL input field. In edit mode, the hotspot viewer is not displayed.'
      }
    }
  }
};

// Story with empty URL
export const EmptyState: Story = {
  ...BaseNovitatesNtdxComponentsHotspotViewer,
  args: {
    ...BaseNovitatesNtdxComponentsHotspotViewer.args
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty state when no image URL is provided.'
      }
    }
  }
};
