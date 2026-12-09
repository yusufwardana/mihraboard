/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Spatial D-pad & Remote Control navigation for Android TV, Google TV, and Smart TV.
 * Supports ArrowUp/Down/Left/Right directional movement, Enter/OK activation,
 * Back/Escape handling, and focus scoping when modals/drawers are active.
 */

import { useEffect } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function isElementVisible(el: HTMLElement): boolean {
  if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') {
    return false;
  }
  const style = getComputedStyle(el);
  if (style.visibility === 'hidden' || style.display === 'none') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 1 && rect.height > 1;
}

function getFocusableElements(scopeRoot: HTMLElement | Document): HTMLElement[] {
  const nodes = Array.from(
    scopeRoot.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  );
  return nodes.filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return false;
    if (el.closest('[aria-hidden="true"]')) return false;
    return isElementVisible(el);
  });
}

function findSpatialCandidate(
  current: HTMLElement | null,
  candidates: HTMLElement[],
  direction: Direction
): HTMLElement | null {
  if (candidates.length === 0) return null;
  if (!current || !candidates.includes(current)) {
    return candidates[0];
  }

  const curRect = current.getBoundingClientRect();
  const cx = curRect.left + curRect.width / 2;
  const cy = curRect.top + curRect.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const cand of candidates) {
    if (cand === current) continue;
    const r = cand.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;

    let primary = 0;
    let secondary = 0;
    let alignedOverlap = false;

    if (direction === 'right') {
      if (dx <= 4) continue;
      primary = dx;
      secondary = Math.abs(dy);
      alignedOverlap = r.bottom > curRect.top && r.top < curRect.bottom;
    } else if (direction === 'left') {
      if (dx >= -4) continue;
      primary = -dx;
      secondary = Math.abs(dy);
      alignedOverlap = r.bottom > curRect.top && r.top < curRect.bottom;
    } else if (direction === 'down') {
      if (dy <= 4) continue;
      primary = dy;
      secondary = Math.abs(dx);
      alignedOverlap = r.right > curRect.left && r.left < curRect.right;
    } else {
      if (dy >= -4) continue;
      primary = -dy;
      secondary = Math.abs(dx);
      alignedOverlap = r.right > curRect.left && r.left < curRect.right;
    }

    // Strongly favor controls aligned along the movement corridor
    const secondaryPenalty = alignedOverlap ? secondary * 0.45 : secondary * 2.4;
    const score = primary + secondaryPenalty;

    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  return best;
}

export interface TvRemoteNavOptions {
  /** Called when TV Back / Escape / Backspace (outside text fields) is pressed */
  onBack?: () => boolean | void;
  /** Optional active dialog selector to trap/scope D-pad focus inside an open modal/drawer */
  modalSelector?: string;
}

export function useTvRemoteNavigation({
  onBack,
  modalSelector = '[role="dialog"][data-tv-modal="true"]',
}: TvRemoteNavOptions): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName ?? '';
      const isTextInput =
        tag === 'INPUT' &&
        !['button', 'submit', 'reset', 'checkbox', 'radio', 'range'].includes(
          (activeEl as HTMLInputElement).type
        );
      const isTextArea = tag === 'TEXTAREA';
      const isSelect = tag === 'SELECT';
      const isRange =
        tag === 'INPUT' && (activeEl as HTMLInputElement).type === 'range';

      // Back / Escape key handling (Android TV Back maps to Escape, BrowserBack, or Backspace)
      if (
        e.key === 'Escape' ||
        e.key === 'GoBack' ||
        e.key === 'BrowserBack' ||
        (e.key === 'Backspace' && !isTextInput && !isTextArea)
      ) {
        if (isTextInput || isTextArea || isSelect) {
          activeEl?.blur();
          e.preventDefault();
          return;
        }
        if (onBack && onBack() === true) {
          e.preventDefault();
        }
        return;
      }

      // Let native controls handle Left/Right when editing text, options, or scrubbing sliders
      if (
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        (isTextInput || isTextArea || isRange)
      ) {
        return;
      }
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && (isSelect || isTextArea)) {
        return;
      }

      const dirMap: Record<string, Direction | undefined> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };

      const direction = dirMap[e.key];
      if (!direction) return;

      const modalRoot = document.querySelector<HTMLElement>(modalSelector);
      const scopeRoot: HTMLElement | Document = modalRoot ?? document;
      const candidates = getFocusableElements(scopeRoot);
      if (candidates.length === 0) return;

      const next = findSpatialCandidate(activeEl, candidates, direction);
      if (next) {
        e.preventDefault();
        next.focus({ preventScroll: false });
        next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalSelector, onBack]);
}
