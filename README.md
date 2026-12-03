# Kyouko’s Unstable Advent Calendar

Standalone frontend for https://itssnowhere.github.io/kyoukos-unstable-advent-calendar-v7/.

The existing calendar API continues to enforce daily unlocks and serve private daily content. This repository contains only the public interface and assets, never private letters or gift codes.

Day 3 is now a browser-local plush collection game. The original single Roblox card was already claimed. This frontend neither authenticates prize sessions nor calls draw, invite, claim or reward endpoints. The original backend claim and recovery remain unchanged. Plush odds are cat 40%, fox 30%, tiger 15%, cheetah 10%, dog 5%, using browser crypto randomness with rejection sampling.

Original frontend source: ItsSnowHere/kyoukos-unstable-advent-calendar at ea2b3ba4871655f059ba61070fe06e31f1e08158. Existing styles, SVG assets, letter and Suno rendering are preserved.

Rollback frontend commit: d48983686bdd393c44df4783fc0dd264d9245588. Reverting this frontend does not reset any backend data.
