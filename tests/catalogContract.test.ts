import { CRAYON_LEVEL_IDS } from "../src/games/crayonLevelIds";
import domineeringLevels from '../src/games/domineeringLevels.json' with {type:'json'};
import elevatorSagaLevels from '../src/games/elevatorSagaLevels.json' with {type:'json'};
import gridGardenLevels from '../src/games/gridGardenLevels.json' with {type:'json'};
import { swapMaps } from "../src/vendor/swapMaps";
import { VIKING_LEVELS } from "../src/vendor/vikingLevelData";
import { BEATRIX_LEVELS } from "../src/vendor/beatrixCore";
import { hexahedralLevels } from "../src/games/hexahedralLevels";
import { cubeComposerLevels } from "../src/games/cubeComposerLevels";
import { parityLevels } from "../src/games/parityLevels";
import { serverSurvivalOriginalLevels } from "../src/games/serverSurvivalOriginalLevels";
import { perimeterGardenLevels } from "../src/games/perimeterGardenLevels";
import { pendulumPushLevels } from "../src/games/pendulumPushLogic";
import { intervalNotesLevels } from "../src/games/intervalNotesLogic";
import { jigsawGardenLevels } from "../src/games/jigsawGardenLogic";
import { pinballGardenLevels } from "../src/games/pinballGardenLogic";
import { cloudHopLevels } from "../src/games/cloudHopLogic";
import { mazeChaseLevels } from "../src/games/mazeChaseLogic";
import { balanceSculptureLevels } from "../src/games/balanceSculptureLogic";
import { dualRescueLevels } from "../src/games/dualRescueLogic";
import { amazonGardenLevels } from "../src/games/amazonGardenLogic";
import { fenceRaceLevels } from "../src/games/fenceRaceLogic";
import { miniGolfLevels } from "../src/games/miniGolfLogic";
import { hexapawnLevels } from "../src/games/hexapawnLogic";
import { riverPongLevels } from "../src/games/riverPongLogic";
import { diceCombinationsLevels } from "../src/games/diceCombinationsLogic";
import { golfCardsLevels } from "../src/games/golfCardsLogic";
import { pyramidCardsLevels } from "../src/games/pyramidCardsLogic";
import { fallingRocksLevels } from "../src/games/fallingRocksLogic";
import { gravityMazeLevels } from "../src/games/gravityMazeLogic";
import { gardenLinksLevels } from "../src/games/gardenLinksLogic";
import { storySequenceLevels } from "../src/games/storySequenceLogic";
import { cloudStackLevels } from "../src/games/cloudStackLogic";
import { crosswordGardenLevels } from "../src/games/crosswordGardenLogic";
import { cipherLettersLevels } from "../src/games/cipherLettersLogic";
import { sceneDifferencesLevels } from "../src/games/sceneDifferencesLogic";
import { soloChessLevels } from "../src/games/soloChessLogic";
import { foxHoundsLevels } from "../src/games/foxHoundsLogic";
import { threeMorrisLevels } from "../src/games/threeMorrisLogic";
import { frogSwapLevels } from "../src/games/frogSwapLogic";
import { dominoTrailLevels } from "../src/games/dominoTrailLogic";
import { starBattleLevels } from "../src/games/starBattleLogic";
import { matchstickEquationsLevels } from "../src/games/matchstickEquationsLogic";
import { tilePairsLevels } from "../src/games/tilePairsLogic";
import { rollingBlockLevels } from "../src/games/rollingBlockLogic";
import { chompGardenLevels } from "../src/games/chompGardenLogic";
import { pipeTurnsLevels } from "../src/games/pipeTurnsLogic";
import { colorTubesLevels } from "../src/games/colorTubesLogic";
import { petalWordLevels } from "../src/games/petalWordsLogic";
import { starSentryLevels } from "../src/games/starSentryLogic";
import { freecellGardenLevels } from "../src/games/freecellGardenLevels";
import { wordLadderLevels } from "../src/games/wordLadderLevels";
import { bloomTapLevels } from "../src/games/bloomTapLogic";
import { chainBloomStages } from "../src/games/chainBloomLogic";
import { lunarLandingLevels } from "../src/games/lunarLandingLogic";
import { crossingStages } from "../src/games/frogCrossingLogic";
import { bubbleShooterLevels } from "../src/games/bubbleShooterLevels";
import { numberlinkLevels } from "../src/games/numberlinkLevels";
import { setTrioLevels } from "../src/games/setTrioLevels";
import { loopoverLevels } from "../src/games/loopoverLevels";
import { ataxxLevels } from "../src/games/ataxxLevels";
import { signpostLevels } from "../src/games/signpostLevels";
import { magnetsLevels } from "../src/games/magnetsLevels";
import { galaxiesLevels } from "../src/games/galaxiesLevels";
import { akariLevels } from "../src/games/akariLevels";
import { floodLevels } from "../src/games/floodLevels";
import { breakoutLevels } from "../src/games/breakoutLogic";
import { runnerLessons } from "../src/games/cloudrunnerLogic";
import { xiangqiLevels } from "../src/games/xiangqiLevels";
import { gomokuLevels } from "../src/games/gomokuLevels";
import { blackboxLevels } from "../src/games/blackboxLevels";
import { pancakeLevels } from "../src/games/pancakeLevels";
import { samegameLevels } from "../src/games/samegameLevels";
import { slantLevels } from "../src/games/slantLevels";
import { memoryRoutesLevels } from "../src/games/memoryRoutesLevels";
import { rhythmEchoLevels } from "../src/games/rhythmEchoLevels";
import { symmetryRepairLevels } from "../src/games/symmetryRepairLevels";
import { probabilityBagLevels } from "../src/games/probabilityBagLevels";
import { paperFoldLevels } from "../src/games/paperFoldLevels";
import { treeRotationsLevels } from "../src/games/treeRotationsLevels";
import { spectralFiltersLevels } from "../src/games/spectralFiltersLevels";
import { waveStudioLevels } from "../src/games/waveStudioLevels";
import { compressionPostLevels } from "../src/games/compressionPostLevels";
import { functionFactoryLevels } from "../src/games/functionFactoryLevels";
import { railwayTimetableLevels } from "../src/games/railwayTimetableLevels";
import { pipeCapacityLevels } from "../src/games/pipeCapacityLevels";
import { binaryBalanceLevels } from "../src/games/binaryBalanceLevels";
import { carryLettersLevels } from "../src/games/carryLettersLevels";
import { fleetLevels } from "../src/games/fleetLevels";
import { iceStopsLevels } from "../src/games/iceStopsLevels";
import { rollingFacesLevels } from "../src/games/rollingFacesLevels";
import { shapeMosaicLevels } from "../src/games/shapeMosaicLevels";
import { codeCluesLevels } from "../src/games/codeCluesLevels";
import { energyDispatchLevels } from "../src/games/energyDispatchLevels";
import { concurrentKitchenLevels } from "../src/games/concurrentKitchenLevels";
import { parabolicTargetsLevels } from "../src/games/parabolicTargetsLevels";
import { currentCircuitLevels } from "../src/games/currentCircuitLevels";
import { budgetTownLevels } from "../src/games/budgetTownLevels";
import { conditionalSorterLevels } from "../src/games/conditionalSorterLevels";
import { stateMachineLocksLevels } from "../src/games/stateMachineLocksLogic";
import {
  townTourLevels,
  postmanRoutesLevels,
} from "../src/games/routeOptimizationLevels";
import { kakuroLevels } from "../src/games/kakuroLogic";
import { arithmeticCageLevels } from "../src/games/arithmeticCageLogic";
import { describe, it, expect } from "vitest";
import { games } from "../src/lib/registry";
import { GAME_IDS } from "../src/lib/catalog";
import { lightLevels } from "../src/games/lightLogic";
import { robotLevels } from "../src/games/robotLogic";
import { bridgeLevels } from "../src/games/bridgeLogic";
import { slideLevels } from "../src/games/slideLogic";
import { sudokuLevels } from "../src/games/sudokuLogic";
import { memoryLevels } from "../src/games/memoryLogic";
import { lightsOutLevels } from "../src/games/lightsOutLogic";
import { minesLevels } from "../src/games/minesLogic";
import { nonogramLevels } from "../src/games/nonogramLogic";
import { connectLevels } from "../src/games/connectLogic";
import { trafficLevels } from "../src/games/trafficLogic";
import { reversiLevels } from "../src/games/reversiLogic";
import { boxLevels } from "../src/games/boxLogic";
import { hanoiLevels } from "../src/games/hanoiLogic";
import { arithmeticLevels } from "../src/games/arithmeticLogic";
import { wordSearchLevels } from "../src/games/wordSearchLogic";
import { balanceLevels } from "../src/games/balanceLogic";
import { gearLevels } from "../src/games/gearLogic";
import { oneStrokeLevels } from "../src/games/oneStrokeLogic";
import { mapColorsLevels } from "../src/games/mapColorsLogic";
import { futoshikiLevels } from "../src/games/futoshikiLogic";
import { skylineLevels } from "../src/games/skylineLogic";
import { waterJugLevels } from "../src/games/waterJugLogic";
import { riverLevels } from "../src/games/riverLogic";
import { sowingLevels } from "../src/games/sowingLogic";
import { nimLevels } from "../src/games/nimLogic";
import { pegLevels } from "../src/games/pegLogic";
import { knightLevels } from "../src/games/knightLogic";
import { hashiLevels } from "../src/games/hashiLogic";
import { slitherlinkLevels } from "../src/games/slitherlinkLogic";
import { booleanCircuitLevels } from "../src/games/booleanCircuitLogic";
import { stackQueueLevels } from "../src/games/stackQueueLogic";
import { shikakuLevels } from "../src/games/shikakuLogic";
import { tentsLevels } from "../src/games/tentsLogic";
import { fractionMosaicLevels } from "../src/games/fractionMosaicLogic";
import { coordinateTreasureLevels } from "../src/games/coordinateTreasureLogic";
import { hexLevels } from "../src/games/hexLogic";
import { dotsLevels } from "../src/games/dotsAndBoxesLogic";
import { inclineLevels } from "../src/games/inclineLogic";
import { buoyancyLevels } from "../src/games/buoyancyLogic";
import { untangleLevels } from "../src/games/untangleLogic";
import { minimumNetworkLevels } from "../src/games/minimumNetworkLogic";
import { hitoriLevels } from "../src/games/hitoriLogic";
import { nurikabeLevels } from "../src/games/nurikabeLogic";
import { binaryCourierLevels } from "../src/games/binaryCourierLogic";
import { sortingNetworkLevels } from "../src/games/sortingNetworkLogic";
import { voxelViewsLevels } from "../src/games/voxelViewsLogic";
import { cubeNetLevels } from "../src/games/cubeNetLogic";
import { angleLevels } from "../src/games/angleRingLogic";
import { treeLevels } from "../src/games/recursiveOrchardLogic";
import { irrigationLevels } from "../src/games/irrigationPlanLogic";
import { tidalLevels } from "../src/games/tidalPostLogic";
import { debugCases } from "../src/games/debugDetectiveLevels";
import { packingLevels } from "../src/games/voxelPackingLevels";
import { appointmentLevels } from "../src/games/appointmentPlannerLevels";
import { equationLevels } from "../src/games/equationBalanceLevels";
import { magneticBoards } from "../src/games/magneticMazeLevels";
import { springBeatLevels } from "../src/games/springBeatLevels";
import { wordChainLevels } from "../src/games/wordChainLevels";
import { latticeSurveyLevels } from "../src/games/latticeSurveyLevels";
import { signalRepairLevels } from "../src/games/signalRepairLevels";
import { cacheShelfLevels } from "../src/games/cacheShelfLevels";
import { bloomCatalogLevels } from "../src/games/bloomCatalogLevels";
import { benches as fixedStepBenchLevels } from "../src/games/fixedStepBenchLevels";
import { photoBoards } from "../src/games/photoBookingLevels";
import { thresholdBoards } from "../src/games/thresholdConsoleBoards";
import dominoArchiveLevels from "../src/games/dominoArchiveLevels.json";
import { grayBoards } from "../src/games/grayDialBoards";
import { stallBoards } from "../src/games/fenwickLedgerBoards";
import { boards as walGemVaultBoards } from "../src/games/walGemVaultLevels";
import { butterflyLevels } from "../src/games/butterflyLevels";
import { handoffLevels } from "../src/games/scoreboardHandoffLevels";
import { mortonScanLevels } from "../src/games/mortonScanLevels";
import { ringDispatchLevels } from "../src/games/ringDispatchLevels";
import { gardenBallotLevels } from "../src/games/gardenBallotLevels";
import { codeTreeLevels } from "../src/games/codeTreeLevels";
import { printTapeLevels } from "../src/games/printTapeLevels";
import { clockCalibrationLevels } from "../src/games/clockCalibrationLevels";
import { boothMatchLevels } from "../src/games/boothMatchLevels";
import { recipeRatioLevels } from "../src/games/recipeRatioLevels";
import { figureSequenceLevels } from "../src/games/figureSequenceLevels";
import { recyclingWorkshopLevels } from "../src/games/recyclingWorkshopLevels";
import { foodWebLevels } from "../src/games/foodWebLevels";
import { parameterLevels } from "../src/games/parameterGardenLevels";
import { mazeBoards } from "../src/games/layeredMazeLevels";
const packs = {
  "irrigation-plan": irrigationLevels,
  "layered-maze": mazeBoards,
  "debug-detective": debugCases,
  "voxel-packing": packingLevels,
  "appointment-planner": appointmentLevels,
  "equation-balance": equationLevels,
  "magnetic-maze": magneticBoards,
  "parameter-garden": parameterLevels,
  "food-web-balance": foodWebLevels,
  "recycling-workshop": recyclingWorkshopLevels,
  "spring-beat": springBeatLevels,
  "word-chain": wordChainLevels,
  "figure-sequence": figureSequenceLevels,
  "recipe-ratio": recipeRatioLevels,
  "booth-match": boothMatchLevels,
  "clock-calibration": clockCalibrationLevels,
  "print-tape": printTapeLevels,
  "code-tree": codeTreeLevels,
  "garden-ballot": gardenBallotLevels,
  "lattice-survey": latticeSurveyLevels,
  "signal-repair": signalRepairLevels,
  "cache-shelf": cacheShelfLevels,
  "ring-dispatch": ringDispatchLevels,
  "morton-scan": mortonScanLevels,
  "bloom-catalog": bloomCatalogLevels,
  "fixed-step-bench": fixedStepBenchLevels,
  "scoreboard-handoff": handoffLevels,
  "fft-butterfly-workbench": butterflyLevels,
  "wal-gem-vault": walGemVaultBoards,
  "photo-booking-desk": photoBoards,
  "fenwick-stall-ledger": stallBoards,
  "gray-dial-inspector": grayBoards,
  "threshold-console": thresholdBoards,
  "domino-archive": dominoArchiveLevels,
  "crayon-contraptions": CRAYON_LEVEL_IDS,
  "hex-a-hop": [], // 100 native map boards, not Playgarden-numbered boards.
  libbet: [], // Original randomized floors, not Playgarden-numbered boards.
  "bit-bang": [], // Original cartridge campaign, no Playgarden-selectable boards.
  ucity: [], // sandbox cartridge with no Playgarden-selectable boards
  "big2small": [], // Original world map; no Playgarden-selectable boards.
  "recursive-orchard": treeLevels,
  "angle-ring": angleLevels,
  "descensus-2": [],
  "tidal-post": tidalLevels,
  domineering: domineeringLevels,
  "grid-garden": gridGardenLevels,
  "elevator-saga": elevatorSagaLevels,
  "hyperspace-garbage-collection": [1,2,3,4],
  "avabranch": [],
  "gridland": [],
  "sql-mystery": [],
  "evolution-of-trust": [],
  "ghosted": Array.from({length:13}, (_,i) => i+1),
  "black-hole-square": Array.from({length:18}, (_,i) => i+1),
  "rollermaze": Array.from({length:25}, (_,i) => i+1),
  "onoff": Array.from({length:25}, (_,i) => i+1),
  "css-diner": Array.from({length:32}, (_,i) => i+1),
  "flexbox-froggy": Array.from({length:24}, (_,i) => i+1),
  "monkey-rally": [1,2,3,4,5,6,7,8],
  "swap": swapMaps.slice(0,24),
  "heal-em-all": [1,2,3,4,5,6],
  "pond": [],
  "blicblock": [],
  "cardq": [],
  "makemaze": [],
  "count-observe": [],
  "zop": [],
  "viking": VIKING_LEVELS,
  "beatrix": BEATRIX_LEVELS,
  "asteroids": [],
  "hexahedral": hexahedralLevels,
  "hexa-battle": [],
  "a-dark-room": [],
  "cube-composer": cubeComposerLevels,
  "swingby": [],
  "rps": [],
  "pizzaarrow": [],
  "parking": [],
  "bamboo": [],
  "castn": [],
  "hextris": [],
  "parity": parityLevels,
  "coil": [],
  "server-survival": serverSurvivalOriginalLevels,
  "perimeter-garden": perimeterGardenLevels,
  "pendulum-push": pendulumPushLevels,
  "interval-notes": intervalNotesLevels,
  "jigsaw-garden": jigsawGardenLevels,
  "pinball-garden": pinballGardenLevels,
  "cloud-hop": cloudHopLevels,
  "maze-chase": mazeChaseLevels,
  "balance-sculpture": balanceSculptureLevels,
  "dual-rescue": dualRescueLevels,
  "amazon-garden": amazonGardenLevels,
  "fence-race": fenceRaceLevels,
  "mini-golf": miniGolfLevels,
  "hexapawn": hexapawnLevels,
  "river-pong": riverPongLevels,
  "dice-combinations": diceCombinationsLevels,
  "golf-cards": golfCardsLevels,
  "pyramid-cards": pyramidCardsLevels,
  "falling-rocks": fallingRocksLevels,
  "gravity-maze": gravityMazeLevels,
  "garden-links": gardenLinksLevels,
  "story-sequence": storySequenceLevels,
  "cloud-stack": cloudStackLevels,
  "crossword-garden": crosswordGardenLevels,
  "cipher-letters": cipherLettersLevels,
  "scene-differences": sceneDifferencesLevels,
  "solo-chess": soloChessLevels,
  "fox-hounds": foxHoundsLevels,
  "three-morris": threeMorrisLevels,
  "frog-swap": frogSwapLevels,
  "domino-trail": dominoTrailLevels,
  "star-battle": starBattleLevels,
  "matchstick-equations": matchstickEquationsLevels,
  "tile-pairs": tilePairsLevels,
  "rolling-block": rollingBlockLevels,
  "chomp-garden": chompGardenLevels,
  "pipe-turns": pipeTurnsLevels,
  "color-tubes": colorTubesLevels,
  flood: floodLevels,
  akari: akariLevels,
  galaxies: galaxiesLevels,
  magnets: magnetsLevels,
  signpost: signpostLevels,
  ataxx: ataxxLevels,
  loopover: loopoverLevels,
  "set-trio": setTrioLevels,
  "numberlink": numberlinkLevels,
  "bubble-shooter": bubbleShooterLevels,
  "frog-crossing": crossingStages,
  "lunar-landing": lunarLandingLevels,
  "chain-bloom": chainBloomStages,
  "bloom-tap": bloomTapLevels,
  "word-ladder": wordLadderLevels,
  "freecell-garden": freecellGardenLevels,
  "star-sentry": starSentryLevels,
  "petal-words": petalWordLevels,
  gomoku: gomokuLevels,
  xiangqi: xiangqiLevels,
  cloudrunner: runnerLessons,
  breakout: breakoutLevels,
  pancake: pancakeLevels,
  blackbox: blackboxLevels,
  samegame: samegameLevels,
  slant: slantLevels,
  "memory-routes": memoryRoutesLevels,
  "rhythm-echo": rhythmEchoLevels,
  "symmetry-repair": symmetryRepairLevels,
  "probability-bag": probabilityBagLevels,

  "paper-fold": paperFoldLevels,
  "tree-rotations": treeRotationsLevels,
  "spectral-filters": spectralFiltersLevels,
  "wave-studio": waveStudioLevels,

  "compression-post": compressionPostLevels,
  "function-factory": functionFactoryLevels,
  "railway-timetable": railwayTimetableLevels,
  "pipe-capacity": pipeCapacityLevels,
  "binary-balance": binaryBalanceLevels,
  "carry-letters": carryLettersLevels,
  "fleet-logic": fleetLevels,
  "ice-stops": iceStopsLevels,
  "rolling-faces": rollingFacesLevels,
  "shape-mosaic": shapeMosaicLevels,
  binary: binaryCourierLevels,
  "sorting-network": sortingNetworkLevels,
  voxel: voxelViewsLevels,
  "cube-net": cubeNetLevels,
  kakuro: kakuroLevels,
  "code-clues": codeCluesLevels,
  "energy-dispatch": energyDispatchLevels,
  "concurrent-kitchen": concurrentKitchenLevels,
  parabolic: parabolicTargetsLevels,
  "current-circuit": currentCircuitLevels,
  "budget-town": budgetTownLevels,
  "conditional-sorter": conditionalSorterLevels,
  "state-machine-locks": stateMachineLocksLevels,
  "town-tour": townTourLevels,
  "postman-routes": postmanRoutesLevels,
  "arithmetic-cage": arithmeticCageLevels,
  untangle: untangleLevels,
  "minimum-network": minimumNetworkLevels,
  hitori: hitoriLevels,
  nurikabe: nurikabeLevels,
  hex: hexLevels,
  dots: dotsLevels,
  incline: inclineLevels,
  buoyancy: buoyancyLevels,
  shikaku: shikakuLevels,
  tents: tentsLevels,
  fraction: fractionMosaicLevels,
  coordinate: coordinateTreasureLevels,
  hashi: hashiLevels,
  slitherlink: slitherlinkLevels,
  circuit: booleanCircuitLevels,
  "stack-queue": stackQueueLevels,
  sowing: sowingLevels,
  nim: nimLevels,
  peg: pegLevels,
  knight: knightLevels,
  futoshiki: futoshikiLevels,
  skyline: skylineLevels,
  jugs: waterJugLevels,
  river: riverLevels,
  balance: balanceLevels,
  gears: gearLevels,
  "one-stroke": oneStrokeLevels,
  "map-colors": mapColorsLevels,
  arithmetic: arithmeticLevels,
  "word-search": wordSearchLevels,
  light: lightLevels,
  robot: robotLevels,
  bridge: bridgeLevels,
  slide: slideLevels,
  sudoku: sudokuLevels,
  memory: memoryLevels,
  "lights-out": lightsOutLevels,
  mines: minesLevels,
  hanoi: hanoiLevels,
  nonogram: nonogramLevels,
  boxes: boxLevels,
  connect: connectLevels,
  reversi: reversiLevels,
  merge: [],
  snake: [],
  falling: [],
  traffic: trafficLevels,
};
describe("Scalable catalog contract", () => {
  it("has unique registered IDs and exactly the implemented set", () => {
    expect(new Set(games.map((g) => g.id)).size).toBe(games.length);
    expect([...games.map((g) => g.id)].sort()).toEqual([...GAME_IDS].sort());
  });
  games.forEach((game) =>
    it(`${game.id} metadata matches its real levels and license`, () => {
      expect(game.levelCount).toBe(packs[game.id].length);
      expect(game.source.license).toBe(
        game.source.kind === "original"
          ? "GPL-3.0-only"
          : (game.id === "swap" || game.id === "sql-mystery")
            ? "CC-BY-SA-4.0"
            : game.id === "heal-em-all"
              ? "GPL-3.0-only"
              : game.id === "monkey-rally"
                ? "CC-BY-4.0"
                : game.id === "xiangqi"
            ? "BSD-2-Clause"
            : (game.id === "a-dark-room" || game.id === "css-diner" || game.id === "gridland")
              ? "MPL-2.0"
              : game.id === "evolution-of-trust"
              ? "CC0-1.0"
              : (game.id === "hextris" || game.id === "hex-a-hop" || game.id === "big2small" || game.id === "ucity" || game.id === "bit-bang")
              ? "GPL-3.0-or-later"
              : game.id === "libbet"
              ? "Zlib"
              : "MIT",
      );
      expect(game.artwork.url).toMatch(/^\.\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:webp|svg|png|jpg)$/);
      for (const root of [
        "https://example.test/",
        "https://example.test/playgarden/",
      ]) {
        const base = new URL(root);
        const artwork = new URL(game.artwork.url, base);
        expect(artwork.origin).toBe(base.origin);
        expect(artwork.pathname).toBe(
          base.pathname + game.artwork.url.slice(2),
        );
      }
    }),
  );
  it("counts only 194 real games and 4053 levels, not the roadmap", () => {
    expect(games).toHaveLength(194);
    expect(games.reduce((sum, g) => sum + g.levelCount, 0)).toBe(4053);
  });
});
