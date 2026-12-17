import type { Command } from 'prosemirror-state';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { describe, expect, it } from 'vitest';

import { tableEditing } from '../src';
import { arrow } from '../src/input';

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

describe('cell dragging', () => {
  it('keeps the starting cell when scrolling before the first cross-cell move', () => {
    const content = doc(table(tr(c11, c11), tr(cAnchor, cHead)));
    const view = new EditorView(document.body, {
      state: EditorState.create({ doc: content, plugins: [tableEditing()] }),
    });
    const cells = view.dom.querySelectorAll('td');
    let underStart = content.tag.anchor;
    view.posAtCoords = ({ left }) => ({
      pos: left === 0 ? underStart : content.tag.head,
      inside: -1,
    });

    try {
      cells[2].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      underStart = view.posAtDOM(cells[0], 0);
      cells[3].dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: 50, buttons: 1 }),
      );
      expect(view.state.selection.toJSON()).toEqual(
        selectionFor(content).toJSON(),
      );
    } finally {
      view.root.dispatchEvent(new MouseEvent('mouseup'));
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
