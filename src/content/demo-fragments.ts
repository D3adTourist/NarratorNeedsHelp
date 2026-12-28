import type { IdentityMode, SubmissionKind } from "@/server/validation/submission";

export type SeedFragment = {
  seedKey: string;
  title?: string;
  body: string;
  kind: SubmissionKind;
  identityMode: IdentityMode;
  displayName?: string;
  provenance: "origin" | "demonstration";
  contentWarning?: string;
};

export const demonstrationFragments: SeedFragment[] = [
  {
    seedKey: "demo-thought-1",
    body: "I keep the receipt even though I already know what it says.",
    kind: "thought",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-unfinished-1",
    body: "If I had answered the phone that night, I think I would have said",
    kind: "unfinished",
    identityMode: "pseudonym",
    displayName: "M.",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-letter-1",
    title: "Unsent",
    body: "I wrote this so it would exist somewhere other than my mouth. You will not receive it. That is the point.",
    kind: "letter",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-memory-1",
    body: "The hallway light was the colour of weak tea. I remember the colour more clearly than the conversation.",
    kind: "memory",
    identityMode: "name",
    displayName: "Archive sample",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-observation-1",
    body: "Someone on the bus practiced a sentence under their breath and then decided against it.",
    kind: "observation",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-confession-1",
    body: "I laughed at the wrong moment and have been replaying it for eleven years.",
    kind: "confession",
    identityMode: "pseudonym",
    displayName: "still here",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-fiction-1",
    title: "The spare key",
    body: "In the story, the house kept a room that no one admitted to cleaning. Dust gathered in the shape of a person who had once waited there.",
    kind: "fiction",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-story-1",
    title: "Two clocks",
    body: "There were two clocks in the kitchen and they never agreed. We treated this as weather. Some mornings belonged to the slow one.",
    kind: "story",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-thought-2",
    body: "Not everything I carry is a wound. Some of it is just badly packed.",
    kind: "thought",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-unfinished-2",
    body: "The last thing I meant to tell you was",
    kind: "unfinished",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-memory-2",
    body: "I can still hear the refrigerator in a flat I left in 2014. I cannot hear what anyone said.",
    kind: "memory",
    identityMode: "anonymous",
    provenance: "demonstration",
  },
  {
    seedKey: "demo-letter-2",
    body: "Dear nobody in particular: the apology arrived late and then kept arriving.",
    kind: "letter",
    identityMode: "pseudonym",
    displayName: "late",
    provenance: "demonstration",
  },
];
