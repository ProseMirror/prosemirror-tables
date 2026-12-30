import type { Command } from 'prosemirror-state';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { describe, expect, it } from 'vitest';

import { arrow, handlePaste } from '../src/input';

import type { TaggedNode } from './build';
import {
  c11,
  cAnchor,
  cCursor,
  cCursorBefore,
  cHead,
  doc,
  selectionFor,
  table,
  tr,
} from './build';

describe('handlePaste', () => {
  it('leaves selected cells unchanged when the clipboard has no text or HTML', () => {
    const content = doc(table(tr(cAnchor, cHead)));
    const state = EditorState.create({
      doc: content,
      selection: selectionFor(content),
    });
    const view = new EditorView(null, { state, handlePaste });
    try {
      expect(view.pasteText('')).toBe(false);
      expect(view.state).toBe(state);
    } finally {
      view.destroy();
    }
  });
});

function test(
  doc: TaggedNode,
  command: Command,
  result: TaggedNode | null | undefined,
) {
  let state = EditorState.create({ doc, selection: selectionFor(doc) });
  const view = new EditorView(document.createElement('div'), { state });
  const ran = command(state, (tr) => (state = state.apply(tr)), view);
  if (result == null) {
    expect(ran).toBe(false);
  } else {
    const expected = {
      doc: result.toJSON(),
      selection: selectionFor(result).toJSON(),
    };
    const actual = state.toJSON();
    expect(actual).toEqual(expected);
  }
}

describe('arrow', () => {
  it('can move cursor to the right cell', () =>
    test(
      table(tr(c11, c11, c11), tr(c11, cCursor, c11), tr(c11, c11, c11)),
      arrow('horiz', 1),
      table(tr(c11, c11, c11), tr(c11, c11, cCursorBefore), tr(c11, c11, c11)),
    ));

  it('can move cursor to the left cell', () =>
    test(
      table(tr(c11, c11, c11), tr(c11, c11, cCursorBefore), tr(c11, c11, c11)),
      arrow('horiz', -1),
      table(tr(c11, c11, c11), tr(c11, cCursor, c11), tr(c11, c11, c11)),
    ));

  it('can move cursor to the bottom cell', () =>
    test(
      table(tr(c11, c11, c11), tr(c11, cCursorBefore, c11), tr(c11, c11, c11)),
      arrow('vert', 1),
      table(tr(c11, c11, c11), tr(c11, c11, c11), tr(c11, cCursorBefore, c11)),
    ));

  it('can move cursor to the top cell', () =>
    test(
      table(tr(c11, c11, c11), tr(c11, c11, c11), tr(c11, cCursorBefore, c11)),
      arrow('vert', -1),
      table(tr(c11, c11, c11), tr(c11, cCursorBefore, c11), tr(c11, c11, c11)),
    ));
});
