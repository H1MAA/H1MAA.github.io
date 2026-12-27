// Maps a theme name to its components. Routes pick one through site.config.ts.
import FramesHome from './frames/Home.astro';
import FramesProject from './frames/Project.astro';
import FramesPage from './frames/Page.astro';
import QuietHome from './quiet/Home.astro';
import QuietProject from './quiet/Project.astro';
import QuietPage from './quiet/Page.astro';
import TerminalHome from './terminal/Home.astro';
import TerminalProject from './terminal/Project.astro';
import TerminalPage from './terminal/Page.astro';
import type { ThemeName } from '../site.config';

export const themes = {
  frames: { Home: FramesHome, Project: FramesProject, Page: FramesPage },
  quiet: { Home: QuietHome, Project: QuietProject, Page: QuietPage },
  terminal: { Home: TerminalHome, Project: TerminalProject, Page: TerminalPage },
} satisfies Record<ThemeName, unknown>;
