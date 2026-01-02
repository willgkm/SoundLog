export enum TrackStatus {
  LISTENED = 'LISTENED',
  SAVED = 'SAVED',
  DISLIKED = 'DISLIKED',
  TO_LISTEN = 'TO_LISTEN',
  IN_PROGRESS = 'IN_PROGRESS'
}

export const isValidTrackStatus = (value: string): value is TrackStatus => {
  return Object.values(TrackStatus).includes(value as TrackStatus);
};
