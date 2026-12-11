import { audio } from './audio/engine';
import { keepAwake } from './lib/device';
import { save, settings } from './lib/settings';
import { timer } from './lib/timer';
import { showNewVersions } from './lib/update';
import { GROUPS, SNOW, SUBWAY, groupOf, isSnow, isSubway, isWater, routeOf, type SceneId, type WaterId } from './scenes/registry';
import { HomeView } from './views/home-view';
import { SceneView } from './views/scene-view';
import type { View } from './views/view';

type Route = { view: 'home' } | { view: 'scene'; id: SceneId };

const WATER_IDS: readonly WaterId[] = ['aquarium', 'sea', 'pond'];

/**
 * #/  ·  #/fire  ·  #/rain  ·  #/water (last used)  ·  #/water/aquarium|sea|pond  ·  #/sand  ·  #/star  ·  #/snow (last used)
 * ·  #/snow/tree|underfoot (an old #/snow/clocktower opens tree)  ·  #/subway (last used)  ·  #/subway/seat|door|window
 */
function parse(hash: string): Route {
  const [first, second] = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (first === 'fire' || first === 'rain' || first === 'sand' || first === 'star') return { view: 'scene', id: first };
  if (first === 'water') {
    const sub = WATER_IDS.find((w) => w === second) ?? settings().water;
    return { view: 'scene', id: sub };
  }
  if (first === 'snow') {
    // 나무 took the place of 시계탑: old links and bookmarks to it open 나무
    const sub = second === 'clocktower' ? 'tree' : (SNOW.find((s) => s.id === second)?.id ?? settings().snow);
    return { view: 'scene', id: sub };
  }
  if (first === 'subway') {
    const sub = SUBWAY.find((s) => s.id === second)?.id ?? settings().subway;
    return { view: 'scene', id: sub };
  }
  return { view: 'home' };
}

export function startApp(root: HTMLElement) {
  let current: View | null = null;
  let currentKey = '';
  /** The scene on screen, or null on home (and before the first screen). */
  const hereScene = () => (currentKey === '' || currentKey === 'home' ? null : (currentKey as SceneId));

  const render = () => {
    const route = parse(location.hash);
    if (route.view === 'scene') {
      const canonical = routeOf(route.id);
      if (location.hash !== canonical) history.replaceState(null, '', canonical);
      if (isWater(route.id)) save({ water: route.id });
      if (isSnow(route.id)) save({ snow: route.id });
      if (isSubway(route.id)) save({ subway: route.id });
    }
    const key = route.view === 'home' ? 'home' : route.id;
    if (key !== currentKey) show(route, key, hereScene());
  };

  const show = (route: Route, key: string, from: SceneId | null) => {
    currentKey = key;

    // let the old screen fade out underneath the new one
    if (current) {
      const old = current;
      old.destroy();
      old.el.classList.add('leaving');
      window.setTimeout(() => old.el.remove(), 700);
    }

    if (route.view === 'home') {
      audio.stop();
      timer.clear();
      keepAwake(false);
      document.title = 'mong · 멍때리기 좋은 곳';
      current = new HomeView(root);
    } else {
      current = new SceneView(root, route.id, from && groupOf(from));
      document.title = `${GROUPS.find((g) => g.id === groupOf(route.id))?.label ?? 'mong'} · mong`;
    }
  };

  window.addEventListener('hashchange', render);
  // any first touch or key press is enough to allow sound
  window.addEventListener('pointerdown', () => audio.unlock(), { capture: true });
  window.addEventListener('keydown', () => audio.unlock(), { capture: true });
  render();
  // a new version shows up by itself on the home screen, or in a scene whose sound has not been turned on yet
  showNewVersions(() => currentKey !== 'home' && audio.ready);
}
