/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { Node, ReactNodeViewRenderer } from "@tiptap/react";
// local imports
import { ChecklistBlock } from "./checklist-block";

// The full state stored in the hidden span
type TChecklistState = {
    title?: string;
    items?: unknown[];
    showCompleted?: boolean;
};

/**
 * Encode all checklist state to base64 for safe embedding as span text content.
 * Base64 chars (A-Za-z0-9+/=) survive any backend HTML sanitizer.
 */
const encodeState = (state: TChecklistState): string => {
    try {
        return btoa(encodeURIComponent(JSON.stringify(state)));
    } catch {
        return btoa("{}");
    }
};

/**
 * Decode all checklist state from hidden span text content.
 * Falls back to reading individual data-* attributes for backward compatibility.
 */
const decodeState = (element: Element): TChecklistState => {
    // Primary: read from hidden span (backend-safe text content)
    try {
        const span = element.querySelector?.(".checklist-state-data");
        const raw = span?.textContent?.trim();
        if (raw) {
            const decoded = JSON.parse(decodeURIComponent(atob(raw)));
            if (decoded && typeof decoded === "object") return decoded;
        }
    } catch {
        // fall through to legacy attribute-based formats
    }

    // Legacy: read from individual data-* attributes
    const items = (() => {
        const rawAttr = element.getAttribute("data-items") || "";
        if (!rawAttr) return [];
        try {
            // Support URL-encoded JSON (legacy) and plain JSON
            const decoded = rawAttr.startsWith("%") ? decodeURIComponent(rawAttr) : rawAttr;
            const parsed = JSON.parse(decoded);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    })();

    return {
        title: element.getAttribute("data-title") ?? "Checklist",
        items,
        showCompleted: element.getAttribute("data-show-completed") !== "false",
    };
};

export const ChecklistExtension = Node.create({
    name: "checklist",
    group: "block",
    atom: true,
    selectable: false,
    draggable: false,

    addAttributes() {
        return {
            title: {
                default: "Checklist",
                parseHTML: (element) => decodeState(element).title ?? "Checklist",
                renderHTML: () => ({}), // stored in span via renderHTML below
            },
            items: {
                default: [],
                parseHTML: (element) => {
                    const items = decodeState(element).items;
                    return Array.isArray(items) ? items : [];
                },
                renderHTML: () => ({}), // stored in span via renderHTML below
            },
            showCompleted: {
                default: true,
                parseHTML: (element) => decodeState(element).showCompleted ?? true,
                renderHTML: () => ({}), // stored in span via renderHTML below
            },
        };
    },

    parseHTML() {
        return [
            {
                tag: 'div[data-type="checklist"]',
                getAttrs: (element) => {
                    if (typeof element === "string") return {};
                    const state = decodeState(element);
                    return {
                        title: state.title ?? "Checklist",
                        items: Array.isArray(state.items) ? state.items : [],
                        showCompleted: state.showCompleted ?? true,
                    };
                },
            },
        ];
    },

    renderHTML({ node }) {
        // Encode all state as base64 text in a hidden span.
        // Backend HTML sanitizers strip data-* attributes but preserve element text content.
        const state: TChecklistState = {
            title: (node as { attrs?: { title?: string } }).attrs?.title ?? "Checklist",
            items: (node as { attrs?: { items?: unknown[] } }).attrs?.items ?? [],
            showCompleted: (node as { attrs?: { showCompleted?: boolean } }).attrs?.showCompleted ?? true,
        };
        const encoded = encodeState(state);

        return [
            "div",
            {
                "data-type": "checklist",
            },
            [
                "span",
                {
                    class: "checklist-state-data",
                    style: "display:none;font-size:0;color:transparent;position:absolute",
                },
                encoded,
            ],
        ];
    },

    addNodeView() {
        return ReactNodeViewRenderer(ChecklistBlock);
    },
});
