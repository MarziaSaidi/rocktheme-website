import { Composition } from "remotion";
import { BEAT } from "./boards/parts";
import { FORMA_BEATS, FormaBoard } from "./boards/Forma";
import { KAIRO_BEATS, KairoBoard } from "./boards/Kairo";
import { SURVUE_BEATS, SurvueBoard } from "./boards/Survue";
import { QUILL_FRAMES, Quill } from "./films/Quill";
import { SURVUE_FRAMES, Survue } from "./films/Survue";
import { FORMA_FRAMES, Forma } from "./films/Forma";
import { KAIRO_FRAMES, Kairo } from "./films/Kairo";

const size = { fps: 30, width: 1920, height: 1080 };

export const RemotionRoot = () => (
  <>
    <Composition id="Quill" component={Quill} durationInFrames={QUILL_FRAMES} {...size} />
    <Composition id="Survue" component={Survue} durationInFrames={SURVUE_FRAMES} {...size} />
    <Composition id="SurvueBoard" component={SurvueBoard} durationInFrames={SURVUE_BEATS * BEAT} {...size} />
    <Composition id="Forma" component={Forma} durationInFrames={FORMA_FRAMES} {...size} />
    <Composition id="FormaBoard" component={FormaBoard} durationInFrames={FORMA_BEATS * BEAT} {...size} />
    <Composition id="Kairo" component={Kairo} durationInFrames={KAIRO_FRAMES} {...size} />
    <Composition id="KairoBoard" component={KairoBoard} durationInFrames={KAIRO_BEATS * BEAT} {...size} />
  </>
);
