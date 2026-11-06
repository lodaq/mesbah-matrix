'use client';

import { getCanvas, setCanvas } from '@/actions/canvas';
import '@/app/index.css';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { toast } from 'sonner';
import {
  computed,
  DefaultActionsMenu,
  DefaultActionsMenuContent,
  DefaultContextMenu,
  DefaultContextMenuContent,
  DefaultDebugMenu,
  DefaultDebugMenuContent,
  DefaultHelpMenu,
  DefaultHelpMenuContent,
  DefaultKeyboardShortcutsDialog,
  DefaultKeyboardShortcutsDialogContent,
  DefaultMainMenu,
  DefaultMainMenuContent,
  DefaultNavigationPanel,
  DefaultPageMenu,
  DefaultQuickActions,
  DefaultQuickActionsContent,
  DefaultSharePanel,
  DefaultStylePanel,
  DefaultStylePanelContent,
  DefaultToolbar,
  DefaultToolbarContent,
  DefaultZoomMenu,
  DefaultZoomMenuContent,
  type Editor,
  getSnapshot,
  hardReset,
  loadSnapshot,
  refreshPage,
  type TLComponents,
  type TLUiActionItem,
  type TLUiAssetUrlOverrides,
  type TLUiContextMenuProps,
  type TLUiKeyboardShortcutsDialogProps,
  type TLUiOverrides,
  type TLUiStylePanelProps,
  Tldraw,
  TldrawUiMenuGroup,
  TldrawUiMenuItem,
  TldrawUiMenuSubmenu,
  useActions,
  useEditor,
  useIsToolSelected,
  useTools,
} from 'tldraw';
import { SlideShapeTool } from './slide-show/slide-shape-tool';
import { SlideShapeUtil } from './slide-show/slide-shape-util';
import { SlidesPanel } from './slide-show/slides-panel';
import './slide-show/slides.css';
import { $currentSlide, getSlides, moveToSlide } from './slide-show/use-slides';
import { StickerTool } from './sticker-tool-util';

function menuAction(action: TLUiActionItem) {
  return {
    ...action,
    icon:
      typeof action.icon === 'string' ? (
        action.icon
      ) : action.icon ? (
        <div>{action.icon}</div>
      ) : undefined,
  };
}

function CanvasTheme() {
  const editor = useEditor();
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    editor.user.updateUserPreferences({
      colorScheme: resolvedTheme?.includes('dark') ? 'dark' : 'light',
    });
  }, [editor, resolvedTheme]);
  return null;
}

//------------------
// TODO: fix icons
// TODO: compare between the files downloaded from my canvas and the original one from tldraw.com to make my file run on the other one and vice versa

// [0]
const saveFile = (editor: Editor) => {
  const { document: TldrawDocument, session } = getSnapshot(editor.store);
  const blob = new Blob([JSON.stringify({ document: TldrawDocument, session })], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = 'Untitled.tldr';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  toast.success('Canvas saved as .tldr file!');
};

const newFile = async () => {
  refreshPage();
  await hardReset();
};

const openFile = async (editor: Editor) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.tldr';

  input.onchange = async (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = JSON.parse(e.target?.result as string);
      loadSnapshot(editor.store, data);
      toast.success('Canvas loaded successfully!');
    };
    reader.readAsText(file);
  };

  input.click();
};

//[1]

function CustomActionsMenu() {
  return (
    <DefaultActionsMenu>
      <DefaultActionsMenuContent />
    </DefaultActionsMenu>
  );
}
//[2]
function CustomContextMenu(props: TLUiContextMenuProps) {
  const actions = useActions();
  return (
    <DefaultContextMenu {...props}>
      <TldrawUiMenuGroup id='example'>
        <TldrawUiMenuItem {...menuAction(actions['clear'])} />
      </TldrawUiMenuGroup>
      <DefaultContextMenuContent />
    </DefaultContextMenu>
  );
}
//[3]
function CustomDebugMenu() {
  return (
    <DefaultDebugMenu>
      <DefaultDebugMenuContent />
    </DefaultDebugMenu>
  );
}
//[4]
function CustomHelpMenu() {
  return (
    <DefaultHelpMenu>
      <DefaultHelpMenuContent />
    </DefaultHelpMenu>
  );
}
//[5]
function CustomKeyboardShortcutsDialog(props: TLUiKeyboardShortcutsDialogProps) {
  const tools = useTools();
  const actions = useActions();

  return (
    <DefaultKeyboardShortcutsDialog {...props}>
      <TldrawUiMenuGroup id='Components' label='Components'>
        <TldrawUiMenuItem {...tools['slide']} />
        <TldrawUiMenuItem {...tools['sticker']} />
      </TldrawUiMenuGroup>
      <TldrawUiMenuGroup id='File' label='File'>
        <TldrawUiMenuItem {...menuAction(actions['new-file'])} />
        <TldrawUiMenuItem {...menuAction(actions['open-file'])} />
        <TldrawUiMenuItem {...menuAction(actions['save-file'])} />
        <TldrawUiMenuItem {...menuAction(actions['clear'])} />
      </TldrawUiMenuGroup>
      <DefaultKeyboardShortcutsDialogContent />
    </DefaultKeyboardShortcutsDialog>
  );
}
//[6]
function CustomMainMenu() {
  const editor = useEditor();
  const actions = useActions();
  return (
    <DefaultMainMenu>
      <TldrawUiMenuSubmenu
        id='file'
        label='File'
        children={
          <>
            <TldrawUiMenuItem {...menuAction(actions['new-file'])} />
            <TldrawUiMenuItem {...menuAction(actions['open-file'])} />
            <TldrawUiMenuItem {...menuAction(actions['save-file'])} />
            <TldrawUiMenuItem {...menuAction(actions['clear'])} />
          </>
        }
      />
      <TldrawUiMenuGroup id='custom'>
        <TldrawUiMenuItem
          id='save'
          label='Save'
          onSelect={async () => {
            const { document, session } = getSnapshot(editor.store);
            const res = await setCanvas({
              document,
              session,
            });
            if (res) {
              toast.success('Canvas saved successfully!');
            } else {
              toast.error('Failed to save the canvas. Please try again.');
            }
          }}
        />
        <TldrawUiMenuItem
          id='restore'
          label='Restore last saved'
          icon='archive-restore'
          onSelect={async () => {
            const res = await getCanvas();
            if (!res) return;
            const { document, session } = res;
            editor.setCurrentTool('select');
            loadSnapshot(editor.store, { document, session });
            if (res) {
              toast.success('Canvas restored successfully!');
            } else {
              toast.error('Failed to restore the canvas. Please try again.');
            }
          }}
        />
      </TldrawUiMenuGroup>
      <DefaultMainMenuContent />
    </DefaultMainMenu>
  );
}
//[7]
function CustomNavigationPanel() {
  return <DefaultNavigationPanel />;
}
//[8]
function CustomPageMenu() {
  return <DefaultPageMenu />;
}
//[9]
function CustomQuickActions() {
  return (
    <DefaultQuickActions>
      <DefaultQuickActionsContent />
    </DefaultQuickActions>
  );
}
//[10]
function CustomStylePanel(props: TLUiStylePanelProps) {
  return (
    <DefaultStylePanel {...props}>
      <DefaultStylePanelContent />
    </DefaultStylePanel>
  );
}
//[11]
function CustomToolbar() {
  const tools = useTools();
  const isStickerSelected = useIsToolSelected(tools['sticker']);
  const isScreenshotSelected = useIsToolSelected(tools['rhombus-2']);
  const isSlideSelected = useIsToolSelected(tools['slide']);

  return (
    <DefaultToolbar>
      <DefaultToolbarContent />
      <TldrawUiMenuItem {...tools['slide']} isSelected={isSlideSelected} />
      <TldrawUiMenuItem {...tools['rhombus-2']} isSelected={isScreenshotSelected} />
      <TldrawUiMenuItem {...tools['sticker']} isSelected={isStickerSelected} />
    </DefaultToolbar>
  );
}
//[12]
function CustomZoomMenu() {
  return (
    <DefaultZoomMenu>
      <DefaultZoomMenuContent />
    </DefaultZoomMenu>
  );
}
//------------------

// [1]
const customTools = [StickerTool, SlideShapeTool];
const customShapeUtils = [SlideShapeUtil];

// [2]

const customUiOverrides: TLUiOverrides = {
  actions(editor, actions) {
    const $slides = computed('slides', () => getSlides(editor));
    return {
      ...actions,
      'next-slide': {
        id: 'next-slide',
        label: 'Next slide',
        kbd: 'right',
        onSelect() {
          const slides = $slides.get();
          const currentSlide = $currentSlide.get();
          const index = slides.findIndex((s) => s.id === currentSlide?.id);
          const nextSlide = slides[index + 1] ?? currentSlide ?? slides[0];
          if (nextSlide) {
            editor.stopCameraAnimation();
            moveToSlide(editor, nextSlide);
          }
        },
      },
      'previous-slide': {
        id: 'previous-slide',
        label: 'Previous slide',
        kbd: 'left',
        onSelect() {
          const slides = $slides.get();
          const currentSlide = $currentSlide.get();
          const index = slides.findIndex((s) => s.id === currentSlide?.id);
          const previousSlide = slides[index - 1] ?? currentSlide ?? slides[slides.length - 1];
          if (previousSlide) {
            editor.stopCameraAnimation();
            moveToSlide(editor, previousSlide);
          }
        },
      },
      'new-file': {
        id: 'new-file',
        label: 'New file',
        onSelect: () => newFile(),
      },
      'open-file': {
        id: 'open-file',
        label: 'Open file',
        onSelect: () => openFile(editor),
        kbd: '$o',
      },
      'save-file': {
        id: 'save-file',
        label: 'Save file',
        onSelect: () => saveFile(editor),
        kbd: '$s',
      },
      clear: {
        id: 'clear',
        label: 'Clear Canvas',
        icon: 'bomb',
        onSelect: () => {
          editor.selectAll().deleteShapes(editor.getSelectedShapeIds());
        },
        kbd: 'c',
      },
    };
  },

  tools(editor, tools) {
    tools.slide = {
      id: 'slide',
      icon: 'group',
      label: 'Slide',
      kbd: 'S',
      onSelect: () => editor.setCurrentTool('slide'),
    };

    tools.sticker = {
      id: 'sticker',
      icon: 'heart',
      label: 'Sticker',
      kbd: 'A',
      onSelect: () => {
        editor.setCurrentTool('sticker');
      },
    };
    return tools;
  },
};

// [4]
const customAssetUrls: TLUiAssetUrlOverrides = {
  icons: {
    heart: '/svgs/heart.svg',
    bomb: '/svgs/bomb.svg',
    'archive-restore': '/svgs/archive-restore.svg',
  },
};

const customComponents: TLComponents = {
  ActionsMenu: CustomActionsMenu,
  ContextMenu: CustomContextMenu,
  DebugMenu: CustomDebugMenu,
  HelpMenu: null,
  KeyboardShortcutsDialog: CustomKeyboardShortcutsDialog,
  MainMenu: CustomMainMenu,
  NavigationPanel: CustomNavigationPanel,
  PageMenu: CustomPageMenu,
  QuickActions: CustomQuickActions,
  StylePanel: CustomStylePanel,
  Toolbar: CustomToolbar,
  ZoomMenu: CustomZoomMenu,
  SharePanel: DefaultSharePanel,
  TopPanel: null,
  HelperButtons: SlidesPanel,
  Minimap: null,
};

export default function Canvas() {
  return (
    <Tldraw
      persistenceKey='persist'
      tools={customTools}
      overrides={customUiOverrides}
      shapeUtils={customShapeUtils}
      assetUrls={customAssetUrls}
      components={customComponents}
    >
      <CanvasTheme />
    </Tldraw>
  );
}
