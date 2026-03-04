/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { Node, ReactNodeViewRenderer } from "@tiptap/react";
// local imports
import { ChecklistBlock } from "./checklist-block";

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
            },
            items: {
                default: [],
            },
            showCompleted: {
                default: true,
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
                        title: element.getAttribute("data-title"),
                        items: JSON.parse(element.getAttribute("data-items") || "[]"),
                        showCompleted: element.getAttribute("data-show-completed") !== "false",
                    };
                },
            },
        ];
    },

    renderHTML({ HTMLAttributes }) {
        return [
            "div",
            {
                ...HTMLAttributes,
                "data-type": "checklist",
                "data-title": HTMLAttributes.title,
                "data-items": JSON.stringify(HTMLAttributes.items),
                "data-show-completed": HTMLAttributes.showCompleted,
            },
        ];
    },

    addNodeView() {
        return ReactNodeViewRenderer(ChecklistBlock);
    },
});
