export type FestivalRegistrationStatus = Readonly<{
  opensAt: number;
  closesAt: number;
  eligible: boolean;
  registered: boolean;
}>;

export const needsFestivalRegistration = (status: FestivalRegistrationStatus | null, now: number): boolean =>
  status !== null && status.eligible && !status.registered && now >= status.opensAt && now < status.closesAt;

