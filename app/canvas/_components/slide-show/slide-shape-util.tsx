import { useCallback } from 'react';
import {
  type Geometry2d,
  getPerfectDashProps,
  type RecordProps,
  Rectangle2d,
  resizeBox,
  ShapeUtil,
  SVGContainer,
  T,
  type TLBaseShape,
  type TLResizeInfo,
  useEditor,
  useValue,
} from 'tldraw';
import { moveToSlide, useSlides } from './use-slides';

export type SlideShape = TLBaseShape<
  'slide',
  {
    w: number;
    h: number;
  }
>;

declare module 'tldraw' {
  interface TLGlobalShapePropsMap {
    slide: { w: number; h: number };
  }
}

export class SlideShapeUtil extends ShapeUtil<SlideShape> {
  static override type = 'slide' as const;
  static override props: RecordProps<SlideShape> = {
    w: T.number,
    h: T.number,
  };

  override canBind() {
    return false;
  }
  override hideRotateHandle = () => {
    return true;
  };

  getDefaultProps(): SlideShape['props'] {
    return {
      w: 720,
      h: 480,
    };
  }

  getGeometry(shape: SlideShape): Geometry2d {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.h,
      isFilled: false,
    });
  }

  override onRotate = (initial: SlideShape) => {
    return initial;
  };

  override onResize = (shape: SlideShape, info: TLResizeInfo<SlideShape>) => {
    return resizeBox(shape, info);
  };

  override onDoubleClick = (shape: SlideShape) => {
    moveToSlide(this.editor, shape);
    this.editor.selectNone();
  };

  override onDoubleClickEdge = (shape: SlideShape) => {
    moveToSlide(this.editor, shape);
    this.editor.selectNone();
  };

  component(shape: SlideShape) {
    return <SlideComponent shape={shape} />;
  }

  getIndicatorPath(shape: SlideShape) {
    const path = new Path2D();
    path.rect(0, 0, shape.props.w, shape.props.h);
    return path;
  }
}

function SlideComponent({ shape }: { shape: SlideShape }) {
  const editor = useEditor();
  const bounds = editor.getShapeGeometry(shape).bounds;

  const zoomLevel = useValue('zoom level', () => editor.getZoomLevel(), [editor]);

  const slides = useSlides();
  const index = slides.findIndex((s) => s.id === shape.id);

  const handleLabelPointerDown = useCallback(() => editor.select(shape.id), [shape.id]);

  if (!bounds) return null;

  return (
    <>
      <div onPointerDown={handleLabelPointerDown} className='slide-shape-label'>
        {`Slide ${index + 1}`}
      </div>
      <SVGContainer>
        <g
          style={{
            stroke: 'var(--color-text)',
            strokeWidth: 'calc(1px * var(--tl-scale))',
            opacity: 0.25,
          }}
          pointerEvents='none'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          {bounds.sides.map((side, i) => {
            const { strokeDasharray, strokeDashoffset } = getPerfectDashProps(
              side[0].dist(side[1]),
              1 / zoomLevel,
              {
                style: 'dashed',
                lengthRatio: 6,
              },
            );

            return (
              <line
                key={`side-${i}`}
                x1={side[0].x}
                y1={side[0].y}
                x2={side[1].x}
                y2={side[1].y}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
              />
            );
          })}
        </g>
      </SVGContainer>
    </>
  );
}
