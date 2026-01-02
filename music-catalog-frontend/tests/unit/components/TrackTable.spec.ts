import { render, fireEvent } from '@testing-library/vue';
import Antd from 'ant-design-vue';
import TrackTable from '../../../src/modules/tracks/components/TrackTable.vue';
import type { TrackListItem } from '../../../src/utils/types';

describe('TrackTable', () => {
  const tracks: TrackListItem[] = [
    {
      id: '1',
      name: 'Song A',
      artistName: 'Artist 1',
      albumName: 'Album 1',
      status: 'SAVED',
      sourceProvider: 'SPOTIFY'
    }
  ];

  const renderComponent = () =>
    render(TrackTable, {
      props: {
        tracks,
        loading: false,
        page: 1,
        pageSize: 10,
        total: 1
      },
      global: {
        plugins: [Antd]
      }
    });

  it('renders track information', () => {
    const { getByText } = renderComponent();
    expect(getByText('Song A')).toBeTruthy();
    expect(getByText('Artist 1')).toBeTruthy();
  });

  it('emits update-status when selecting a new status', async () => {
    const { getByText, findByTestId, emitted } = renderComponent();

    await fireEvent.click(getByText('Alterar status'));
    const option = await findByTestId('status-option-LISTENED');
    await fireEvent.click(option);

    const events = emitted()['update-status'];
    expect(events?.[0][0]).toEqual({ trackId: '1', status: 'LISTENED' });
  });
});
