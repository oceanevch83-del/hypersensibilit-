/**
 * L'état partagé du « monde intérieur » (le fond animé en WebGL).
 * Le rendu (InnerWorld) lit ces valeurs à chaque image ; l'ouverture les
 * anime pour la plongée dans les émotions.
 */
export const world = {
  /** visibilité de la silhouette (atténuée pendant le prologue de l'ouverture) */
  reveal: 1,
  /** 0 → 1 : la silhouette s'illumine, les flux s'intensifient */
  enter: 0,
  /** 0 → 1 : la caméra plonge vers la tête de la silhouette */
  zoom: 0,
  /** vrai pendant la plongée : le rendu passe en pleine cadence */
  plunging: false,
};

const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * La plongée : la silhouette s'illumine, les couleurs se mélangent, l'image se
 * déforme, la caméra entre dans les flux ; au plus fort de la lumière, on
 * appelle `atPeak` (passage à la première séquence), puis la lumière retombe.
 */
export function plunge(atPeak: () => void, flash: HTMLElement | null, duration = 2600): Promise<void> {
  return new Promise((resolve) => {
    world.plunging = true;
    const t0 = performance.now();
    let peaked = false;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / duration);
      world.enter = ease(Math.min(1, k * 1.4));
      world.zoom = k * k * k;
      if (flash) flash.style.opacity = String(Math.max(0, (k - 0.62) / 0.38));
      if (k < 1) {
        requestAnimationFrame(step);
        return;
      }
      if (!peaked) {
        peaked = true;
        atPeak();
        world.enter = 0;
        world.zoom = 0;
        world.plunging = false;
        if (flash) {
          flash.style.transition = 'opacity 1.1s cubic-bezier(0.16, 1, 0.3, 1)';
          requestAnimationFrame(() => {
            flash.style.opacity = '0';
            window.setTimeout(() => {
              flash.style.transition = '';
              resolve();
            }, 1150);
          });
        } else resolve();
      }
    };
    requestAnimationFrame(step);
  });
}
