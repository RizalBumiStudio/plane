/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React from "react";
import { NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { Trash2 } from "lucide-react";

// types
export interface IChecklistItem {
    id: string;
    text: string;
    completed: boolean;
}

const stopPropagation = (e: React.KeyboardEvent | React.FocusEvent | React.MouseEvent) => {
    e.stopPropagation();
};

export const ChecklistBlock: React.FC<NodeViewProps> = ({ node, updateAttributes, deleteNode }) => {
    const { title, items, showCompleted } = node.attrs as {
        title: string;
        items: IChecklistItem[];
        showCompleted: boolean;
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        updateAttributes({ title: e.target.value });
    };

    const handleAddItem = () => {
        const newItem: IChecklistItem = {
            id: Math.random().toString(36).substr(2, 9),
            text: "",
            completed: false,
        };
        updateAttributes({ items: [...items, newItem] });
    };

    const handleToggleItem = (id: string) => {
        const updatedItems = items.map((item) =>
            item.id === id ? { ...item, completed: !item.completed } : item
        );
        updateAttributes({ items: updatedItems });
    };

    const handleItemTextChange = (id: string, text: string) => {
        const updatedItems = items.map((item) => (item.id === id ? { ...item, text } : item));
        updateAttributes({ items: updatedItems });
    };

    const handleDeleteItem = (id: string) => {
        const updatedItems = items.filter((item) => item.id !== id);
        updateAttributes({ items: updatedItems });
    };

    const toggleShowCompleted = () => {
        updateAttributes({ showCompleted: !showCompleted });
    };

    const completedCount = items.filter((item) => item.completed).length;
    const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

    const filteredItems = showCompleted ? items : items.filter((item) => !item.completed);
    const allCompleted = items.length > 0 && items.every((item) => item.completed);

    const handleToggleAll = () => {
        const newItems = items.map((item) => ({ ...item, completed: !allCompleted }));
        updateAttributes({ items: newItems });
    };

    return (
        <NodeViewWrapper className="checklist-block my-4">
            <div
                role="presentation"
                className="flex flex-col"
                onMouseDown={stopPropagation}
            >
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 flex-grow">
                        <div className="flex items-center justify-center size-5">
                            <input
                                type="checkbox"
                                checked={allCompleted}
                                onChange={handleToggleAll}
                                onMouseDown={stopPropagation}
                                className="size-4 rounded border-border-200 text-custom-primary focus:ring-custom-primary cursor-pointer transition-colors"
                            />
                        </div>
                        <input
                            type="text"
                            value={title}
                            onChange={handleTitleChange}
                            onKeyDown={stopPropagation}
                            onFocus={stopPropagation}
                            className="bg-transparent border-none outline-none focus:outline-none focus:ring-0 font-bold text-sm text-custom-text-100 flex-grow"
                            placeholder="Checklist title..."
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        {items.length > 0 && completedCount > 0 && <button
                            onClick={toggleShowCompleted}
                            onMouseDown={stopPropagation}
                            className="px-3 py-1 text-xs font-medium bg-custom-surface-2 hover:bg-custom-surface-3 border border-border-200 rounded transition-colors text-custom-text-200"
                        >
                            {showCompleted
                                ? `Hide checked items (${completedCount})`
                                : `Show checked items (${completedCount})`}
                        </button>
                        }
                        <button
                            onClick={() => deleteNode()}
                            onMouseDown={stopPropagation}
                            className="px-3 py-1 text-xs font-medium bg-custom-surface-2 hover:bg-custom-surface-3 border border-border-200 rounded transition-colors text-custom-text-200"
                        >
                            Delete
                        </button>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center gap-2 px-1 py-1">
                    <span className="text-[11px] text-custom-text-200 font-medium min-w-[24px]">
                        {progress}%
                    </span>
                    <div className="flex-grow h-1.5 bg-custom-surface-2 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-[#507a22] transition-all duration-300 ease-in-out rounded-full"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* All-done banner */}
                {allCompleted && !showCompleted && items.length > 0 && (
                    <div className="flex items-center gap-2 px-3 py-2 mt-1 rounded-md bg-[#f0f7e6] border border-[#c3e0a0] text-[#507a22] text-xs font-medium">
                        <span>✓</span>
                        <span>Everything in this checklist is complete!</span>
                    </div>
                )}

                {/* Items List */}
                <div className="flex flex-col gap-0.5 mt-2">
                    {filteredItems.map((item) => (
                        <div key={item.id} className="group flex items-center gap-2 p-1 hover:bg-custom-surface-2 rounded transition-colors">
                            <input
                                type="checkbox"
                                checked={item.completed}
                                onChange={() => handleToggleItem(item.id)}
                                onMouseDown={stopPropagation}
                                className="size-3.5 rounded border-border-200 text-custom-primary focus:ring-custom-primary cursor-pointer transition-colors"
                            />
                            <input
                                type="text"
                                value={item.text}
                                onChange={(e) => handleItemTextChange(item.id, e.target.value)}
                                onKeyDown={stopPropagation}
                                onFocus={stopPropagation}
                                className={`flex-grow bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-sm py-0.5 px-0 ${item.completed ? "line-through text-custom-text-400" : "text-custom-text-200"
                                    }`}
                                placeholder="Item text..."
                            />
                            <button
                                onClick={() => handleDeleteItem(item.id)}
                                onMouseDown={stopPropagation}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-custom-surface-3 rounded transition-all text-custom-text-400 hover:text-red-500"
                            >
                                <Trash2 className="size-3" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="px-1 mt-2">
                    <button
                        onClick={handleAddItem}
                        onMouseDown={stopPropagation}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-custom-surface-2 hover:bg-custom-surface-3 border border-border-200 rounded transition-colors text-custom-text-200"
                    >
                        Add an item
                    </button>
                </div>
            </div>
        </NodeViewWrapper>
    );
};
