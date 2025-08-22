export interface DragItem {
  type: string;
  id?: string;
  sectionType?: string;
  artistType?: string;
  index?: number;
}

export const DragTypes = {
  SECTION: 'SECTION',
  SECTION_REORDER: 'SECTION_REORDER',
} as const;

export interface SectionDragItem extends DragItem {
  type: typeof DragTypes.SECTION;
  sectionType: string;
  artistType: string;
}

export interface SectionReorderItem extends DragItem {
  type: typeof DragTypes.SECTION_REORDER;
  id: string;
  index: number;
}

export function createSectionDragItem(sectionType: string, artistType: string): SectionDragItem {
  return {
    type: DragTypes.SECTION,
    sectionType,
    artistType,
  };
}

export function createSectionReorderItem(id: string, index: number): SectionReorderItem {
  return {
    type: DragTypes.SECTION_REORDER,
    id,
    index,
  };
}

export function isSectionDragItem(item: DragItem): item is SectionDragItem {
  return item.type === DragTypes.SECTION && !!item.sectionType && !!item.artistType;
}

export function isSectionReorderItem(item: DragItem): item is SectionReorderItem {
  return item.type === DragTypes.SECTION_REORDER && !!item.id && typeof item.index === 'number';
}

// Utility functions for drag and drop operations
export function moveArrayItem<T>(array: T[], fromIndex: number, toIndex: number): T[] {
  const result = [...array];
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return result;
}

export function insertArrayItem<T>(array: T[], item: T, index: number): T[] {
  const result = [...array];
  result.splice(index, 0, item);
  return result;
}

export function removeArrayItem<T>(array: T[], index: number): T[] {
  const result = [...array];
  result.splice(index, 1);
  return result;
}

// Drag preview customization
export const dragPreviewStyle = {
  transform: 'rotate(5deg)',
  opacity: 0.8,
  cursor: 'grabbing',
};

export const dropZoneStyle = {
  minHeight: '100px',
  border: '2px dashed #ccc',
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.2s ease',
};

export const dropZoneActiveStyle = {
  ...dropZoneStyle,
  borderColor: '#007bff',
  backgroundColor: 'rgba(0, 123, 255, 0.1)',
};

// Touch support for mobile devices
export const touchBackendOptions = {
  enableMouseEvents: true,
  delayTouchStart: 200,
  delayMouseStart: 0,
  touchSlop: 5,
};

// Accessibility helpers
export function createDragAnnouncement(action: string, item: string): string {
  switch (action) {
    case 'start':
      return `Started dragging ${item}`;
    case 'drop':
      return `Dropped ${item}`;
    case 'cancel':
      return `Cancelled dragging ${item}`;
    default:
      return `${action} ${item}`;
  }
}

export function getDropTargetAnnouncement(isOver: boolean, canDrop: boolean): string {
  if (isOver && canDrop) {
    return 'Drop zone active - release to drop item';
  } else if (canDrop) {
    return 'Valid drop zone';
  } else {
    return 'Invalid drop zone';
  }
}
