export type BranchMapLocation = {
  latitude: number;
  longitude: number;
  embed: string;
};

const branchMapLocations = {
  templeRoad: {
    latitude: 31.543769795108176,
    longitude: 74.30131208345725,
    embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14080.786665088352!2d74.30131208345725!3d31.543769795108176!2m3!1f0!2f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391904abc21e7a59%3A0x41b310db3ec280ff!2sHeera%20Chargha!5e0!3m2!1sen!2s!4v1796580109461!5m2!1sen!2s",
  },
  guldashtTown: {
    latitude: 31.542419697264904,
    longitude: 74.3238767371815,
    embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d54405.35999418495!2d74.3238767371815!3d31.542419697264904!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39190f1569a4966d%3A0xf2e988e3e06945b9!2sHeera%20Chargha!5e0!3m2!1sen!2s!4v1796578709935!5m2!1sen!2s",
  },
} satisfies Record<string, BranchMapLocation>;

export function getBranchMapLocation(branchName = "", branchSlug = "") {
  const identity = `${branchName} ${branchSlug}`;
  if (/temple\s*road/i.test(identity)) return branchMapLocations.templeRoad;
  if (/guldasht\s*town/i.test(identity)) return branchMapLocations.guldashtTown;
  return null;
}
