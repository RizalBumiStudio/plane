/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { Node, ReactNodeViewRenderer } from "@tiptap/react";
// local imports
import { ChecklistBlock } from "./checklist-block";

/**
 * Encode items array to base64 for safe embedding as text content.
 * Base64 chars (A-Za-z0-9+/=) survive any HTML sanitizer.
 */
const encodeItems = (items: unknown[]): string => {
    try {
        return btoa(encodeURIComponent(JSON.stringify(items)));
    } catch {
        return btoa("[]");
    }
};

/**
 * Decode items from hidden span text content (primary) or legacy data-items attribute (fallback).
 */
const decodeItems = (element: Element): unknown[] => {
    // Primary: read from hidden span (backend-safe text content)
    try {
        const span = element.querySelector?.(".checklist-items-data");
        const raw = span?.textContent?.trim();
        if (raw) {
            return JSON.parse(decodeURIComponent(atob(raw)));
        }
    } catch {
        // fall through to legacy formats
    }

    // Legacy fallback 1: URL-encoded data-items
    // Legacy fallback 2: plain JSON data-items
    const rawAttr = element.getAttribute("data-items") || "";
    if (!rawAttr) return [];
    try {
        const decoded = rawAttr.startsWith("%") ? decodeURIComponent(rawAttr) : rawAttr;
        const parsed = JSON.parse(decoded);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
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
                parseHTML: (element) => element.getAttribute("data-title") ?? "Checklist",
                renderHTML: (attributes) => ({ "data-title": attributes.title ?? "Checklist" }),
            },
            items: {
                default: [],
                // Read from hidden span textContent (backend preserves element content)
                parseHTML: (element) => decodeItems(element),
                // No attribute needed – stored in span via renderHTML below
                renderHTML: () => ({}),
            },
            showCompleted: {
                default: true,
                parseHTML: (element) => element.getAttribute("data-show-completed") !== "false",
                renderHTML: (attributes) => ({
                    "data-show-completed": String(attributes.showCompleted ?? true),
                }),
            },
        };
    },

    parseHTML() {
        return [
            {
                tag: 'div[data-type="checklist"]',
                getAttrs: (element) => {
                    if (typeof element === "string") return {};
                    return {
                        title: element.getAttribute("data-title") ?? "Checklist",
                        items: decodeItems(element),
                        showCompleted: element.getAttribute("data-show-completed") !== "false",
                    };
                },
            },
        ];
    },

    renderHTML({ HTMLAttributes, node }) {
        // Encode items as base64 text in a hidden span so backend can't strip it.
        // Backends sanitize HTML attributes but always preserve element text content.
        const itemsEncoded = encodeItems((node as { attrs?: { items?: unknown[] } }).attrs?.items ?? []);

        return [
            "div",
            {
                ...HTMLAttributes,
                "data-type": "checklist",
            },
            // Hidden span carries the checklist data as text content
            ["span", { class: "checklist-items-data", style: "display:none;font-size:0;color:transparent;position:absolute" }, itemsEncoded],
        ];
    },

    addNodeView() {
        return ReactNodeViewRenderer(ChecklistBlock);
    },
});
