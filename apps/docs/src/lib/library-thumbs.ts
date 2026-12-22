/**
 * Minimal wireframe of every catalog component, drawn on a 144x72 canvas.
 *
 * A drawing is a list of shapes separated by ";". Lower case is neutral,
 * upper case is accent: r box, t text bar, c circle, l line, p open path,
 * f closed filled shape. Colours live in library.css (theme tokens only).
 */
type N = number;
const j = (...parts: string[]): string => parts.join(';');
const times = (n: N, draw: (i: N) => string): string =>
  j(...Array.from({ length: n }, (_, i) => draw(i)));

const box = (x: N, y: N, w: N, h: N) => `r ${x} ${y} ${w} ${h}`;
const hot = (x: N, y: N, w: N, h: N) => `R ${x} ${y} ${w} ${h}`;
const bar = (x: N, y: N, w: N) => `t ${x} ${y} ${w} 3`;
const ink = (x: N, y: N, w: N) => `T ${x} ${y} ${w} 3`;
const dot = (x: N, y: N, r: N) => `c ${x} ${y} ${r}`;
const pin = (x: N, y: N, r: N) => `C ${x} ${y} ${r}`;
const line = (x1: N, y1: N, x2: N, y2: N) => `l ${x1} ${y1} ${x2} ${y2}`;
const mark = (x1: N, y1: N, x2: N, y2: N) => `L ${x1} ${y1} ${x2} ${y2}`;
const path = (d: string) => `p ${d}`;
const trace = (d: string) => `P ${d}`;
const shape = (d: string) => `f ${d}`;
const fill = (d: string) => `F ${d}`;

const check = (x: N, y: N) => trace(`M${x} ${y}l2.5 2.5 4.5-5`);
const caret = (x: N, y: N) => path(`M${x} ${y}l3 3 3-3`);
const cross = (x: N, y: N) => path(`M${x} ${y}l5 5M${x + 5} ${y}l-5 5`);
const plus = (x: N, y: N) => trace(`M${x - 5} ${y}h10M${x} ${y - 5}v10`);
const lens = (x: N, y: N) => j(dot(x, y, 4), line(x + 3, y + 3, x + 7, y + 7));
const folder = (x: N, y: N) => shape(`M${x} ${y}h4l2 2h5v7h-11z`);
const play = (x: N, y: N) => fill(`M${x} ${y}l9 5-9 5z`);
const picture = (x: N, y: N, w: N, h: N) =>
  j(
    box(x, y, w, h),
    pin(x + w * 0.25, y + h * 0.3, 3),
    shape(
      `M${x} ${y + h}L${x + w * 0.4} ${y + h * 0.5}L${x + w * 0.6} ${y + h * 0.75}L${x + w * 0.75} ${y + h * 0.6}L${x + w} ${y + h}z`,
    ),
  );
const field = (x: N, y: N, w: N, ...inner: string[]) =>
  j(box(x, y, w, 16), ...inner);
const label = bar(28, 14, 28);
const input = (...inner: string[]) => j(label, field(28, 26, 88, ...inner));
const lines = (x: N, y: N, w: N, n: N, gap = 8) =>
  times(n, (i) => bar(x, y + i * gap, w - (i % 2) * 12));
const frame = box(18, 6, 108, 60);
const head = j(frame, line(18, 18, 126, 18));
const cells = (cols: N, rows: N, x: N, y: N, w: N, h: N) =>
  times(cols * rows, (i) =>
    box(x + (i % cols) * w, y + Math.floor(i / cols) * h, w, h),
  );
const pop = (x: N, y: N, w: N, n: N) =>
  j(
    box(x, y, w, n * 10 + 4),
    hot(x + 3, y + 3, w - 6, 9),
    times(n - 1, (i) => bar(x + 6, y + 17 + i * 10, w - 16 - i * 5)),
  );
const month = (x: N, y: N, ...picked: N[]) =>
  times(28, (i) =>
    (picked.includes(i) ? pin : dot)(
      x + (i % 7) * 8,
      y + Math.floor(i / 7) * 8,
      picked.includes(i) ? 3.5 : 1.5,
    ),
  );
const clockFace = (x: N, y: N, r: N) =>
  j(dot(x, y, r), mark(x, y, x, y - r * 0.7), mark(x, y, x + r * 0.5, y));
const axes = path('M24 8v56h100');
const node = (x: N, y: N) => box(x, y, 24, 12);

export const THUMBNAILS: Readonly<Record<string, string>> = {
  // Data & Grids
  WarGrid: j(
    box(22, 10, 100, 52),
    hot(22, 10, 100, 12),
    line(55, 10, 55, 62),
    line(89, 10, 89, 62),
    times(3, (r) =>
      j(
        line(22, 22 + r * 13, 122, 22 + r * 13),
        bar(27, 27 + r * 13, 20),
        bar(60, 27 + r * 13, 22),
        bar(94, 27 + r * 13, 16),
      ),
    ),
  ),
  WarTreeGrid: j(
    box(22, 10, 100, 52),
    line(22, 22, 122, 22),
    line(88, 10, 88, 62),
    ink(28, 15, 20),
    caret(27, 27),
    folder(37, 23),
    bar(52, 28, 28),
    folder(45, 36),
    bar(60, 41, 22),
    folder(45, 49),
    bar(60, 54, 18),
    times(3, (i) => bar(95, 28 + i * 13, 18)),
  ),
  WarPivotGrid: j(
    box(22, 10, 100, 52),
    hot(52, 10, 70, 10),
    hot(22, 30, 30, 32),
    line(52, 10, 52, 62),
    line(22, 30, 122, 30),
    line(87, 20, 87, 62),
    line(52, 20, 122, 20),
    times(3, (r) =>
      j(
        bar(27, 36 + r * 9, 18),
        bar(62, 36 + r * 9, 14),
        bar(98, 36 + r * 9, 14),
      ),
    ),
  ),
  WarSpreadsheet: j(
    cells(6, 5, 24, 11, 16, 10),
    box(24, 11, 96, 10),
    times(5, (i) => pin(48 + (i % 5) * 16, 16, 1.5)),
    times(4, (i) => bar(28, 25 + i * 10, 7)),
    hot(56, 31, 32, 20),
  ),
  WarPropertyGrid: j(
    box(30, 8, 84, 56),
    hot(30, 8, 84, 11),
    line(68, 19, 68, 64),
    times(3, (i) =>
      j(line(30, 34 + i * 15, 114, 34 + i * 15), bar(36, 25 + i * 15, 24)),
    ),
    bar(74, 25, 30),
    box(74, 38, 8, 8),
    check(75, 42),
    pin(78, 57, 3.5),
    bar(86, 55, 18),
  ),
  WarDataList: times(3, (i) =>
    j(
      box(30, 8 + i * 20, 84, 16),
      pin(40, 16 + i * 20, 4),
      bar(50, 12 + i * 20, 40),
      bar(50, 18 + i * 20, 54),
    ),
  ),
  WarDataView: j(
    hot(100, 6, 10, 10),
    box(112, 6, 10, 10),
    bar(22, 9, 34),
    times(3, (i) =>
      j(
        box(22 + i * 35, 22, 30, 42),
        hot(25 + i * 35, 25, 24, 18),
        bar(26 + i * 35, 49, 22),
        bar(26 + i * 35, 56, 14),
      ),
    ),
  ),
  WarVirtualScroller: j(
    box(32, 4, 76, 10),
    box(32, 18, 76, 11),
    box(32, 31, 76, 11),
    box(32, 44, 76, 11),
    box(32, 58, 76, 10),
    path('M28 17h84M28 56h84'),
    times(3, (i) => bar(40, 22 + i * 13, 50 - i * 8)),
    box(114, 4, 5, 64),
    hot(114, 26, 5, 16),
  ),
  WarQueryBuilder: j(
    hot(18, 8, 28, 11),
    path('M24 19v39h14M24 35h14'),
    times(2, (i) =>
      j(
        box(38, 29 + i * 23, 28, 12),
        box(70, 29 + i * 23, 18, 12),
        box(92, 29 + i * 23, 34, 12),
        bar(43, 34 + i * 23, 18),
        ink(76, 34 + i * 23, 6),
      ),
    ),
  ),
  WarDataPager: j(
    lines(30, 12, 84, 3, 9),
    path('M30 52l-4 4 4 4'),
    times(4, (i) => (i === 1 ? hot : box)(40 + i * 17, 49, 14, 14)),
    path('M112 52l4 4-4 4'),
  ),

  // Buttons & Triggers
  WarButton: j(
    box(26, 20, 42, 16),
    bar(36, 27, 22),
    hot(76, 20, 42, 16),
    ink(86, 27, 22),
    box(51, 44, 42, 16),
    bar(61, 51, 22),
  ),
  WarIconButton: j(
    hot(44, 24, 24, 24),
    plus(56, 36),
    box(76, 24, 24, 24),
    lens(86, 34),
  ),
  WarToggleButton: j(hot(36, 25, 72, 22), check(46, 36), ink(60, 34, 36)),
  WarButtonGroup: j(
    box(24, 28, 96, 16),
    hot(24, 28, 32, 16),
    line(88, 28, 88, 44),
    ink(31, 35, 18),
    bar(63, 35, 18),
    bar(95, 35, 18),
  ),
  WarSplitButton: j(
    hot(40, 8, 64, 16),
    mark(88, 8, 88, 24),
    ink(50, 15, 28),
    caret(93, 14),
    pop(52, 28, 52, 3),
  ),
  WarDropdownButton: j(
    box(44, 8, 56, 16),
    bar(52, 15, 28),
    caret(86, 14),
    pop(44, 28, 56, 3),
  ),
  WarFAB: j(lines(24, 12, 70, 4, 11), pin(108, 48, 15), plus(108, 48)),
  WarSpeedDial: j(
    pin(72, 36, 10),
    plus(72, 36),
    dot(72, 12, 7),
    dot(93, 24, 7),
    dot(93, 48, 7),
    dot(72, 60, 7),
    dot(51, 48, 7),
    dot(51, 24, 7),
  ),
  WarCopyButton: j(
    box(58, 14, 30, 36),
    hot(48, 24, 30, 36),
    ink(54, 34, 18),
    ink(54, 42, 14),
    check(98, 34),
  ),

  // Form Inputs
  WarTextBox: input(bar(34, 33, 36), mark(74, 30, 74, 38)),
  WarTextArea: j(
    bar(28, 8, 28),
    box(28, 16, 88, 48),
    lines(34, 23, 72, 4, 9),
    path('M106 62l8-8M110 62l4-4'),
  ),
  WarPasswordInput: input(
    times(6, (i) => pin(37 + i * 9, 34, 2.5)),
    path('M96 34q7-7 14 0q-7 7-14 0'),
    dot(103, 34, 2),
  ),
  WarNumericTextBox: input(
    bar(34, 33, 24),
    line(100, 26, 100, 42),
    line(100, 34, 116, 34),
    trace('M105 32l3-3 3 3M105 37l3 3 3-3'),
  ),
  WarMaskedInput: input(
    ink(34, 33, 12),
    path('M50 34h4'),
    ink(58, 33, 12),
    path('M74 34h4M82 37h6M91 37h6M100 37h6'),
  ),
  WarCurrencyInput: input(
    hot(28, 26, 18, 16),
    trace('M40 30q-8-1-6 3t4 3q2 5-6 3M37 28v12'),
    bar(80, 33, 30),
  ),
  WarSearchBox: j(
    field(28, 18, 88, lens(38, 25), bar(52, 25, 34), cross(104, 23)),
    box(28, 38, 88, 26),
    lines(36, 44, 68, 3, 7),
  ),
  WarPinInput: times(5, (i) =>
    j(
      (i < 2 ? hot : box)(25 + i * 20, 28, 15, 18),
      i < 2 ? pin(32.5 + i * 20, 37, 3) : bar(29 + i * 20, 40, 7),
    ),
  ),
  WarInPlaceEditor: j(
    bar(30, 14, 60),
    field(28, 27, 60, ink(34, 34, 32)),
    hot(92, 27, 16, 16),
    check(96, 35),
    box(110, 27, 16, 16),
    cross(115.5, 32.5),
    bar(30, 55, 72),
  ),
  WarSlider: j(
    box(24, 34, 96, 4),
    hot(24, 34, 56, 4),
    pin(80, 36, 7),
    bar(24, 50, 10),
    bar(110, 50, 10),
    hot(70, 12, 20, 12),
  ),
  WarRangeSlider: j(
    box(24, 34, 96, 4),
    hot(48, 34, 48, 4),
    pin(48, 36, 7),
    pin(96, 36, 7),
    bar(24, 50, 10),
    bar(110, 50, 10),
  ),
  WarRating: times(5, (i) =>
    (i < 3 ? fill : shape)(
      `M${32 + i * 20} 27l2.6 6h6l-5 4.2 2 6.8-5.6-4-5.6 4 2-6.8-5-4.2h6z`,
    ),
  ),
  WarColorPicker: j(
    box(30, 8, 62, 40),
    shape('M30 48L92 8v40z'),
    pin(66, 22, 4),
    box(30, 54, 62, 6),
    hot(30, 54, 24, 6),
    pin(54, 57, 4),
    times(4, (i) => (i === 1 ? pin : dot)(106, 13 + i * 15, 6)),
  ),
  WarSignaturePad: j(
    box(24, 8, 96, 56),
    line(34, 50, 110, 50),
    trace('M38 44c8-28 18-24 12-4s8 4 14-6-2 20 10 10 8-14 14-4 10 4 18-2'),
    cross(108, 14),
  ),
  WarInputGroup: j(
    box(22, 28, 100, 16),
    box(22, 28, 22, 16),
    hot(96, 28, 26, 16),
    bar(28, 35, 10),
    bar(50, 35, 30),
    ink(102, 35, 14),
  ),
  WarForm: j(
    bar(36, 6, 24),
    box(36, 12, 72, 11),
    bar(36, 28, 30),
    box(36, 34, 72, 11),
    hot(82, 52, 26, 12),
    box(52, 52, 26, 12),
  ),

  // Selection & Pickers
  WarCheckbox: j(hot(40, 28, 16, 16), check(44, 36), bar(64, 34, 40)),
  WarTriStateCheckbox: j(
    hot(30, 28, 16, 16),
    check(34, 36),
    hot(64, 28, 16, 16),
    mark(68, 36, 76, 36),
    box(98, 28, 16, 16),
  ),
  WarCheckboxGroup: j(
    times(3, (i) =>
      j(
        (i < 2 ? hot : box)(40, 12 + i * 19, 11, 11),
        bar(58, 16 + i * 19, 46 - i * 6),
      ),
    ),
    check(42, 18),
    check(42, 37),
  ),
  WarRadioGroup: j(
    times(3, (i) =>
      j(dot(46, 17 + i * 19, 6), bar(60, 16 + i * 19, 42 - i * 5)),
    ),
    pin(46, 36, 3),
  ),
  WarSwitch: j(
    'R 38 18 34 16 8',
    pin(63, 26, 5.5),
    bar(80, 25, 30),
    'r 38 42 34 16 8',
    dot(47, 50, 5.5),
    bar(80, 49, 22),
  ),
  WarSelect: j(
    field(36, 6, 72, ink(42, 13, 32), caret(96, 12)),
    pop(36, 26, 72, 4),
  ),
  WarComboBox: j(
    field(32, 6, 80, bar(38, 13, 24), mark(66, 10, 66, 18)),
    hot(96, 6, 16, 16),
    caret(101, 12),
    pop(32, 26, 80, 3),
  ),
  WarMultiSelect: j(
    box(24, 8, 96, 18),
    hot(28, 12, 28, 10),
    hot(60, 12, 28, 10),
    caret(108, 15),
    box(24, 30, 96, 36),
    times(3, (i) =>
      j(box(30, 35 + i * 10, 7, 7), bar(44, 37 + i * 10, 48 - i * 8)),
    ),
    check(31, 38),
    check(31, 48),
  ),
  WarAutoComplete: j(
    field(32, 6, 80, ink(38, 13, 14), mark(56, 10, 56, 18)),
    box(32, 26, 80, 38),
    times(3, (i) =>
      j(ink(38, 32 + i * 11, 12), bar(52, 32 + i * 11, 40 - i * 9)),
    ),
  ),
  WarCascadingSelect: j(
    times(3, (i) =>
      j(
        box(20 + i * 36, 14, 32, 46),
        hot(23 + i * 36, 19 + i * 12, 26, 10),
        bar(26 + i * 36, i ? 22 : 36, 18),
        bar(26 + i * 36, i === 2 ? 36 : 48, 14),
      ),
    ),
    path('M46 21l2 3-2 3M82 33l2 3-2 3'),
  ),
  WarTransferList: j(
    box(18, 10, 42, 52),
    box(84, 10, 42, 52),
    lines(25, 18, 28, 4, 11),
    lines(91, 18, 28, 2, 11),
    hot(65, 22, 14, 12),
    box(65, 40, 14, 12),
    trace('M69 28h6l-3-3M75 28l-3 3'),
    path('M75 46h-6l3-3M69 46l3 3'),
  ),
  WarListBox: j(
    box(36, 8, 72, 56),
    hot(39, 22, 66, 12),
    bar(44, 15, 44),
    ink(44, 27, 36),
    bar(44, 40, 50),
    bar(44, 52, 30),
  ),

  // Date & Time
  WarDatePicker: j(
    field(40, 4, 64, bar(46, 11, 28), box(90, 7, 9, 9)),
    box(40, 24, 64, 46),
    month(48, 33, 9),
  ),
  WarDateRangePicker: j(
    field(16, 6, 52, bar(22, 13, 30)),
    field(76, 6, 52, bar(82, 13, 30)),
    path('M69 14h6'),
    hot(40, 39, 36, 8),
    month(48, 35, 8, 12),
  ),
  WarTimePicker: j(
    box(34, 8, 76, 56),
    hot(38, 29, 68, 14),
    line(72, 8, 72, 64),
    times(2, (c) =>
      j(
        bar(48 + c * 36, 17, 12),
        ink(48 + c * 36, 35, 12),
        bar(48 + c * 36, 52, 12),
      ),
    ),
  ),
  WarDateTimePicker: j(
    box(18, 10, 66, 52),
    ink(26, 16, 30),
    month(27, 29, 17),
    box(90, 10, 36, 52),
    clockFace(108, 30, 13),
    bar(98, 51, 20),
  ),
  WarCalendar: j(
    box(30, 4, 84, 64),
    hot(30, 4, 84, 12),
    path('M38 7l-3 3 3 3M106 7l3 3-3 3'),
    ink(60, 9, 24),
    month(48, 26, 3, 16),
    times(2, (i) => bar(48 + i * 24, 60, 16)),
  ),
  WarMonthYearPicker: j(
    path('M38 11l-3 3 3 3M106 11l3 3-3 3'),
    ink(58, 12, 28),
    times(9, (i) =>
      j(
        (i === 4 ? hot : box)(
          32 + (i % 3) * 28,
          24 + Math.floor(i / 3) * 14,
          24,
          11,
        ),
        bar(38 + (i % 3) * 28, 28 + Math.floor(i / 3) * 14, 12),
      ),
    ),
  ),
  WarClock: j(
    clockFace(72, 36, 28),
    path('M72 10v4M72 58v4M46 36h4M94 36h4'),
    pin(72, 36, 2.5),
  ),
  WarCountdown: j(
    times(3, (i) =>
      j(
        box(24 + i * 35, 18, 26, 30),
        ink(30 + i * 35, 28, 14),
        ink(30 + i * 35, 35, 14),
        bar(29 + i * 35, 54, 16),
      ),
    ),
    pin(54.5, 28, 1.5),
    pin(54.5, 38, 1.5),
    pin(89.5, 28, 1.5),
    pin(89.5, 38, 1.5),
  ),

  // Navigation
  WarAppBar: j(
    hot(18, 8, 108, 16),
    mark(25, 13, 33, 13),
    mark(25, 16, 33, 16),
    mark(25, 19, 33, 19),
    ink(40, 15, 26),
    pin(104, 16, 3),
    pin(116, 16, 4),
    box(18, 24, 108, 42),
    lines(28, 36, 80, 3),
  ),
  WarSidebar: j(
    frame,
    box(18, 6, 34, 60),
    hot(22, 20, 26, 10),
    pin(28, 13, 3),
    ink(28, 24, 14),
    bar(24, 37, 20),
    bar(24, 47, 16),
    bar(62, 16, 40),
    box(62, 26, 54, 32),
  ),
  WarMenuBar: j(
    box(18, 8, 108, 14),
    hot(46, 11, 24, 8),
    bar(24, 14, 14),
    ink(51, 14, 14),
    bar(78, 14, 14),
    bar(102, 14, 14),
    pop(46, 24, 52, 4),
  ),
  WarContextMenu: j(
    box(20, 8, 104, 56),
    shape('M40 18v14l4-3 3 6 3-1-3-6h5z'),
    pop(56, 26, 52, 3),
  ),
  WarMegaMenu: j(
    box(18, 6, 108, 12),
    ink(26, 11, 18),
    bar(54, 11, 18),
    bar(82, 11, 18),
    box(18, 22, 108, 44),
    times(3, (c) => j(ink(26 + c * 34, 29, 18), lines(26 + c * 34, 39, 24, 3))),
  ),
  WarBreadcrumb: j(
    shape('M20 36l7-6 7 6v8h-14z'),
    path('M42 33l4 4-4 4M80 33l4 4-4 4'),
    bar(52, 36, 22),
    hot(90, 30, 34, 15),
    ink(96, 36, 22),
  ),
  WarTabs: j(
    box(20, 22, 104, 42),
    hot(20, 8, 34, 14),
    ink(27, 14, 20),
    bar(64, 14, 20),
    bar(98, 14, 20),
    mark(20, 22, 54, 22),
    lines(30, 34, 80, 3),
  ),
  WarStepper: j(
    line(36, 30, 108, 30),
    mark(36, 30, 72, 30),
    pin(32, 30, 9),
    check(28, 30),
    pin(72, 30, 9),
    pin(72, 30, 3),
    dot(112, 30, 9),
    bar(22, 48, 20),
    ink(62, 48, 20),
    bar(102, 48, 20),
  ),
  WarPagination: j(
    path('M24 32l-4 4 4 4M120 32l4 4-4 4'),
    times(5, (i) => (i === 2 ? hot : box)(31 + i * 17, 29, 14, 14)),
    times(3, (i) => dot(61 + i * 11, 56, 2)),
  ),
  WarTreeView: j(
    caret(30, 11),
    folder(40, 8),
    bar(56, 13, 34),
    path('M45 20v38M45 27h8M45 58h8M64 32v12h8'),
    folder(53, 22),
    bar(69, 27, 30),
    box(72, 40, 8, 9),
    ink(85, 43, 24),
    folder(53, 53),
    bar(69, 58, 22),
  ),
  WarAnchor: j(
    lines(22, 12, 70, 6, 10),
    line(102, 10, 102, 62),
    mark(102, 24, 102, 38),
    bar(108, 15, 18),
    ink(108, 29, 16),
    bar(108, 43, 18),
    bar(112, 55, 12),
  ),
  WarCommandPalette: j(
    box(28, 6, 88, 60),
    lens(38, 15),
    bar(52, 15, 30),
    line(28, 26, 116, 26),
    hot(32, 30, 80, 10),
    times(3, (i) =>
      j((i ? bar : ink)(38, 34 + i * 11, 34), box(94, 32 + i * 11, 12, 6)),
    ),
  ),
  WarBackToTop: j(
    lines(24, 12, 68, 5, 11),
    pin(110, 48, 13),
    trace('M110 55v-14M104 47l6-6 6 6'),
  ),

  // Layout & Surfaces
  WarCard: j(
    box(40, 5, 64, 62),
    picture(40, 5, 64, 28),
    bar(48, 40, 34),
    bar(48, 47, 48),
    hot(48, 54, 22, 8),
  ),
  WarAccordion: j(
    hot(28, 8, 88, 12),
    ink(34, 13, 30),
    caret(104, 12),
    box(28, 20, 88, 20),
    lines(34, 25, 70, 2),
    box(28, 42, 88, 11),
    box(28, 55, 88, 11),
    bar(34, 46, 38),
    bar(34, 59, 26),
    path('M105 44l3 3-3 3M105 57l3 3-3 3'),
  ),
  WarCollapse: j(
    hot(28, 14, 88, 16),
    caret(36, 21),
    ink(50, 21, 34),
    box(28, 30, 88, 28),
    lines(40, 36, 62, 3, 7),
  ),
  WarSplitter: j(
    frame,
    line(62, 6, 62, 66),
    mark(62, 28, 62, 44),
    pin(62, 36, 4),
    line(62, 40, 126, 40),
    lines(26, 16, 28, 4),
    lines(72, 16, 44, 2),
    lines(72, 49, 44, 2),
  ),
  WarDockManager: j(
    box(18, 6, 28, 60),
    box(46, 6, 80, 40),
    box(46, 46, 80, 20),
    ink(24, 12, 16),
    hot(46, 6, 30, 9),
    box(76, 6, 30, 9),
    hot(86, 22, 28, 18),
    path('M92 28h16M92 34h10'),
    lines(54, 52, 56, 2, 6),
  ),
  WarDashboardLayout: j(
    times(3, (i) => j(box(18 + i * 37, 6, 34, 18), ink(24 + i * 37, 14, 16))),
    box(18, 28, 70, 38),
    trace('M24 58l14-14 12 8 14-18 16 10'),
    box(92, 28, 34, 38),
    dot(109, 47, 11),
    fill('M109 47v-11a11 11 0 0 1 11 11z'),
  ),
  WarGridSystem: j(
    times(12, (i) => box(18 + i * 9, 6, 7, 60)),
    hot(18, 14, 106, 12),
    hot(18, 32, 52, 26),
    hot(72, 32, 52, 26),
  ),
  WarStack: j(
    box(40, 6, 64, 16),
    hot(40, 28, 64, 16),
    box(40, 50, 64, 16),
    path('M114 22v6M111 22h6M111 28h6M114 44v6M111 44h6M111 50h6'),
  ),
  WarDivider: j(
    lines(32, 12, 80, 2),
    mark(24, 36, 56, 36),
    ink(62, 35, 20),
    mark(88, 36, 120, 36),
    lines(32, 50, 80, 2),
  ),
  WarScrollArea: j(
    box(30, 6, 84, 60),
    lines(38, 13, 60, 6, 9),
    box(105, 10, 5, 46),
    hot(105, 16, 5, 18),
    box(34, 59, 66, 4),
    hot(44, 59, 28, 4),
  ),
  WarResizableBox: j(
    hot(36, 14, 72, 44),
    pin(36, 14, 3.5),
    pin(72, 14, 3.5),
    pin(108, 14, 3.5),
    pin(36, 36, 3.5),
    pin(108, 36, 3.5),
    pin(36, 58, 3.5),
    pin(72, 58, 3.5),
    pin(108, 58, 3.5),
    path('M114 62l8 6M122 63v5h-6'),
  ),
  WarMasonry: j(
    box(24, 6, 30, 34),
    box(24, 44, 30, 22),
    hot(57, 6, 30, 18),
    box(57, 28, 30, 38),
    box(90, 6, 30, 26),
    box(90, 36, 30, 16),
    box(90, 56, 30, 10),
  ),

  // Overlays & Dialogs
  WarModal: j(
    shape('M14 4h116v64h-116z'),
    box(34, 14, 76, 44),
    line(34, 27, 110, 27),
    ink(41, 20, 30),
    cross(100, 18),
    lines(42, 33, 58, 2, 7),
    hot(82, 46, 22, 8),
    box(56, 46, 22, 8),
  ),
  WarAlertDialog: j(
    box(36, 8, 72, 56),
    fill('M72 14l10 17h-20z'),
    mark(72, 20, 72, 25),
    bar(52, 38, 40),
    bar(58, 45, 28),
    box(43, 52, 27, 9),
    hot(74, 52, 27, 9),
  ),
  WarDrawer: j(
    shape('M18 6h108v60h-108z'),
    box(80, 6, 46, 60),
    ink(86, 13, 22),
    cross(116, 11),
    lines(86, 26, 32, 3, 9),
    hot(86, 52, 32, 9),
  ),
  WarWindow: j(
    box(30, 8, 84, 56),
    hot(30, 8, 84, 13),
    ink(36, 13, 26),
    path('M86 17h6'),
    box(95, 12, 6, 6),
    cross(105, 12),
    lines(40, 31, 62, 3),
    path('M104 62l8-8M108 62l4-4'),
  ),
  WarPopover: j(
    box(28, 6, 88, 40),
    ink(36, 13, 30),
    lines(36, 22, 70, 2),
    hot(36, 34, 24, 8),
    path('M66 46l6 7 6-7'),
    box(56, 55, 32, 11),
  ),
  WarTooltip: j(
    hot(40, 12, 64, 18),
    ink(48, 20, 48),
    fill('M66 30l6 7 6-7z'),
    box(52, 44, 40, 16),
    bar(60, 51, 24),
  ),
  WarDropdown: j(
    bar(34, 13, 36),
    caret(76, 12),
    box(30, 24, 76, 42),
    hot(33, 28, 70, 10),
    ink(38, 32, 30),
    bar(38, 43, 44),
    line(30, 51, 106, 51),
    bar(38, 57, 36),
  ),
  WarLightbox: j(
    shape('M14 4h116v64h-116z'),
    picture(40, 10, 64, 42),
    cross(116, 9),
    path('M28 28l-5 5 5 5M116 28l5 5-5 5'),
    times(3, (i) => (i ? box : hot)(55 + i * 12, 56, 10, 9)),
  ),
  WarBottomSheet: j(
    box(46, 4, 52, 64),
    shape('M46 4h52v28h-52z'),
    hot(46, 32, 52, 36),
    mark(66, 37, 78, 37),
    lines(54, 45, 36, 3, 7),
  ),
  WarBackdrop: j(
    shape('M18 6h108v60h-108z'),
    path('M18 36l30-30M18 66l60-60M48 66l60-60M78 66l48-48M108 66l18-18'),
    pin(72, 36, 10),
    trace('M72 30a6 6 0 1 1-6 6'),
  ),

  // Feedback & Indicators
  WarAlert: j(
    hot(22, 22, 100, 28),
    dot(36, 36, 7),
    mark(36, 32, 36, 37),
    pin(36, 40, 1),
    ink(50, 30, 40),
    bar(50, 39, 54),
    cross(111, 28),
  ),
  WarToast: j(
    box(18, 6, 108, 60),
    box(62, 28, 58, 14),
    box(62, 46, 58, 16),
    pin(70, 35, 3.5),
    bar(78, 34, 30),
    pin(70, 54, 3.5),
    check(68, 54),
    bar(78, 50, 34),
    bar(78, 56, 24),
  ),
  WarProgressBar: j(
    bar(26, 20, 34),
    ink(104, 20, 14),
    'r 26 30 92 10 5',
    'R 26 30 60 10 5',
    'r 26 48 92 5 2',
    'R 26 48 30 5 2',
  ),
  WarSpinner: j(
    dot(72, 36, 22),
    trace('M72 14a22 22 0 0 1 22 22'),
    trace('M72 18a18 18 0 0 1 18 18'),
  ),
  WarSkeleton: j(
    't 30 12 20 20 10',
    't 58 15 54 5',
    't 58 25 36 5',
    't 30 40 84 6',
    't 30 50 84 6',
    't 30 60 52 6',
  ),
  WarBadge: j(
    box(52, 20, 36, 36),
    bar(60, 36, 20),
    pin(88, 20, 11),
    ink(83, 19, 10),
  ),
  WarChip: j(
    'R 22 28 46 16 8',
    ink(30, 35, 22),
    cross(57, 33.5),
    'r 74 28 48 16 8',
    pin(83, 36, 5),
    bar(92, 35, 22),
  ),
  WarAvatar: j(
    dot(50, 36, 18),
    pin(50, 31, 6),
    fill('M39 49q11-18 22 0q-11 8-22 0z'),
    dot(84, 36, 11),
    dot(98, 36, 11),
    dot(112, 36, 11),
  ),
  WarEmptyState: j(
    shape('M50 22l8-14h28l8 14v14h-44z'),
    path('M50 22h13l3 6h12l3-6h13'),
    bar(52, 44, 40),
    bar(42, 51, 60),
    hot(58, 58, 28, 10),
  ),
  WarResultPage: j(
    pin(72, 22, 15),
    check(68, 22),
    ink(50, 44, 44),
    bar(40, 51, 64),
    box(44, 58, 26, 10),
    hot(74, 58, 26, 10),
  ),
  WarTour: j(
    box(20, 8, 40, 20),
    hot(24, 12, 32, 12),
    box(54, 34, 70, 32),
    path('M62 34l-6-10'),
    ink(62, 41, 36),
    bar(62, 49, 52),
    times(3, (i) => (i ? dot : pin)(65 + i * 8, 59, 2)),
    hot(100, 55, 18, 8),
  ),

  // Charts & Data Viz
  WarLineChart: j(
    axes,
    trace('M28 52l18-18 18 8 18-24 18 12 20-20'),
    path('M28 60l18-8 18 2 18-12 18 4 20-10'),
    pin(82, 18, 3),
  ),
  WarBarChart: j(
    axes,
    box(32, 38, 12, 26),
    hot(50, 20, 12, 44),
    box(68, 30, 12, 34),
    hot(86, 10, 12, 54),
    box(104, 44, 12, 20),
  ),
  WarPieChart: j(
    dot(62, 36, 28),
    fill('M62 36V8a28 28 0 0 1 24 42z'),
    path('M62 36L38 50'),
    times(3, (i) =>
      j((i ? box : hot)(102, 20 + i * 13, 7, 7), bar(113, 22 + i * 13, 16)),
    ),
  ),
  WarScatterChart: j(
    axes,
    pin(36, 52, 3),
    dot(46, 44, 3),
    pin(54, 50, 3),
    pin(62, 36, 3),
    dot(70, 42, 3),
    pin(80, 28, 4),
    dot(90, 34, 3),
    pin(98, 18, 3),
    pin(112, 22, 5),
    dot(104, 12, 3),
  ),
  WarRadarChart: j(
    shape('M72 6l31 22-12 36h-38l-12-36z'),
    path('M72 38V6M72 38l31-10M72 38l19 26M72 38l-19 26M72 38l-31-10'),
    fill('M72 16l18 17-5 22-20-5-8-18z'),
  ),
  WarHeatmap: times(32, (i) =>
    ([2, 3, 9, 10, 11, 17, 18, 22, 30].includes(i) ? hot : box)(
      26 + (i % 8) * 12,
      12 + Math.floor(i / 8) * 12,
      10,
      10,
    ),
  ),
  WarTreemap: j(
    hot(22, 8, 48, 56),
    box(72, 8, 50, 30),
    hot(72, 40, 28, 24),
    box(102, 40, 20, 14),
    box(102, 56, 20, 8),
    ink(28, 15, 24),
  ),
  WarGeoMap: j(
    box(22, 8, 44, 30),
    hot(68, 8, 30, 22),
    box(100, 8, 22, 40),
    hot(22, 40, 30, 24),
    box(54, 40, 44, 24),
    pin(44, 24, 5),
    pin(80, 50, 7),
  ),
  WarSunburst: j(
    dot(72, 36, 30),
    dot(72, 36, 20),
    pin(72, 36, 9),
    fill('M72 16V6a30 30 0 0 1 30 30H92a20 20 0 0 0-20-20z'),
    path('M72 45v21M63 36H42M79 43l14 14'),
  ),
  WarSankeyDiagram: j(
    shape('M28 36C70 36 70 44 116 44v20C70 64 70 58 28 58z'),
    fill('M28 10C70 10 70 8 116 8v26C70 34 70 32 28 32z'),
    hot(22, 10, 6, 22),
    box(22, 36, 6, 22),
    box(116, 8, 6, 26),
    box(116, 44, 6, 20),
  ),
  WarFunnelChart: j(
    fill('M28 8h88l-10 14H38z'),
    shape('M39 24h66l-10 14H49z'),
    fill('M50 40h44l-9 13H59z'),
    shape('M60 55h24v11H60z'),
  ),
  WarGauge: j(
    path('M34 56a38 38 0 0 1 76 0'),
    path('M44 56a28 28 0 0 1 56 0'),
    fill('M34 56a38 38 0 0 1 49-36l-3 10a28 28 0 0 0-36 26z'),
    mark(72, 56, 86, 34),
    pin(72, 56, 4),
    bar(62, 64, 20),
  ),
  WarPropertyGrid: j(
    box(22, 8, 100, 56),
    bar(30, 17, 30),
    bar(76, 17, 38),
    bar(30, 29, 24),
    mark(76, 31, 84, 31),
    bar(30, 41, 34),
    ink(76, 39, 38),
    bar(30, 53, 20),
    bar(76, 53, 30),
  ),
  WarCommandPalette: j(
    box(22, 8, 100, 56),
    bar(30, 17, 60),
    bar(30, 28, 84),
    mark(30, 38, 36, 44),
    ink(42, 39, 44),
    bar(42, 52, 36),
  ),
  WarSpreadsheet: j(
    box(22, 10, 100, 52),
    bar(28, 16, 88),
    bar(28, 28, 24),
    bar(60, 28, 24),
    bar(92, 28, 24),
    mark(28, 38, 56, 44),
    bar(60, 39, 24),
    bar(92, 39, 24),
    bar(28, 50, 24),
  ),
  WarStat: j(
    box(34, 10, 76, 52),
    bar(44, 20, 30),
    ink(44, 33, 40),
    mark(44, 52, 50, 46),
    mark(50, 46, 54, 50),
    bar(60, 47, 30),
  ),
  WarIcon: j(
    box(40, 14, 28, 28),
    ink(46, 28, 16),
    mark(84, 30, 92, 38),
    mark(92, 38, 104, 18),
  ),
  WarSparkline: j(
    bar(18, 29, 26),
    ink(18, 39, 18),
    trace('M54 44l8-8 8 5 8-14 8 10 8-3 8 8 8-18 8 6'),
    pin(118, 30, 3),
  ),
  WarCandlestickChart: j(
    axes,
    times(7, (i) => {
      const y = [34, 26, 32, 20, 28, 16, 12][i] ?? 0;
      return j(
        line(35 + i * 13, y - 7, 35 + i * 13, y + 29),
        (i % 2 ? box : hot)(31 + i * 13, y, 8, 20),
      );
    }),
  ),
  WarGeoMap: j(
    shape('M22 18l18-10 20 6-4 14-14 4-4 14-12-8z'),
    shape('M70 12l26-6 28 10-8 16-18-2-8 12-16-10z'),
    shape('M62 44l18 4 6 12-12 8-10-10z'),
    fill('M100 40a7 7 0 0 1 14 0q0 6-7 14q-7-8-7-14z'),
    pin(40, 22, 4),
  ),
  WarOrgChart: j(
    hot(58, 8, 28, 14),
    path('M72 22v12M32 46V34h80v12M72 34v12'),
    node(20, 46),
    node(60, 46),
    node(100, 46),
  ),
  WarWordCloud: j(
    'T 48 31 48 10',
    't 30 20 34 6',
    'T 72 18 26 6',
    't 102 28 22 5',
    'T 22 34 20 5',
    't 36 48 28 7',
    'T 70 47 40 6',
    't 56 10 22 4',
    't 58 60 30 4',
    'T 104 40 16 3',
  ),

  // Enterprise Productivity
  WarScheduler: j(
    box(18, 6, 108, 60),
    line(18, 18, 126, 18),
    times(4, (i) => line(36 + i * 22.5, 6, 36 + i * 22.5, 66)),
    times(4, (i) => j(bar(23, 25 + i * 10, 8), bar(41 + i * 22.5, 11, 12))),
    hot(38, 24, 18, 18),
    box(60.5, 38, 18, 22),
    hot(83, 30, 18, 12),
    hot(105.5, 44, 18, 18),
  ),
  WarGanttChart: j(
    line(52, 4, 52, 68),
    times(4, (i) => bar(18, 13 + i * 15, 26 - (i % 2) * 8)),
    hot(56, 10, 28, 9),
    hot(70, 25, 34, 9),
    box(92, 40, 24, 9),
    shape('M116 54l6 6-6 6-6-6z'),
    path('M84 14h4v11M104 30h4v10'),
  ),
  WarKanbanBoard: j(
    times(3, (c) => j(box(18 + c * 37, 6, 34, 60), ink(23 + c * 37, 11, 18))),
    box(22, 20, 26, 14),
    box(22, 38, 26, 14),
    hot(59, 24, 26, 16),
    box(96, 20, 26, 14),
  ),
  WarScheduler: j(
    box(8, 8, 128, 56),
    line(8, 20, 136, 20),
    line(50, 8, 50, 64),
    line(93, 8, 93, 64),
    hot(12, 26, 34, 14),
    hot(54, 36, 34, 22),
    box(97, 30, 34, 12),
  ),
  WarTimeline: j(
    line(40, 6, 40, 66),
    times(3, (i) =>
      j(
        (i < 2 ? pin : dot)(40, 14 + i * 22, 5),
        bar(18, 13 + i * 22, 12),
        box(52, 6 + i * 22, 66, 17),
        bar(58, 11 + i * 22, 34),
        bar(58, 17 + i * 22, 50),
      ),
    ),
  ),
  WarDiagram: j(
    node(20, 12),
    hot(100, 12, 24, 12),
    'r 60 46 24 14 7',
    shape('M72 6l16 12-16 12-16-12z'),
    path('M44 18h12M88 18h12M72 30v16'),
  ),
  WarWorkflowDesigner: j(
    box(16, 6, 18, 60),
    times(3, (i) => box(20, 11 + i * 18, 10, 10)),
    'R 42 29 22 14 7',
    node(74, 12),
    node(74, 48),
    hot(108, 30, 20, 12),
    trace('M64 36h4V18h6M68 36v18h6'),
    path('M98 18h5v18h5M98 54h5V36'),
  ),
  WarMindMap: j(
    'R 56 28 32 16 8',
    trace(
      'M56 32C46 32 48 14 38 14M56 40C46 40 48 58 38 58M88 32c10 0 8-18 18-18M88 36h18M88 40c10 0 8 18 18 18',
    ),
    bar(18, 13, 18),
    bar(18, 57, 18),
    bar(108, 13, 18),
    bar(108, 35, 18),
    bar(108, 57, 18),
  ),
  WarRichTextEditor: j(
    head,
    trace(
      'M26 9v6h3q4-1.5 0-3q3-1.5 0-3zM42 9h-4M40 15h-4M40 9l-2 6M48 9v3q3 5 6 0V9M48 16h6',
    ),
    line(62, 8, 62, 16),
    lines(68, 11, 20, 1),
    'T 28 25 50 6',
    lines(28, 37, 88, 4, 7),
  ),
  WarMarkdownEditor: j(
    head,
    line(72, 18, 72, 66),
    trace('M26 25l-2 10M31 25l-2 10M23 28h10M22 32h10'),
    bar(38, 29, 24),
    lines(24, 42, 40, 3),
    'T 80 25 34 6',
    lines(80, 38, 38, 4, 7),
    ink(24, 11, 20),
    bar(80, 11, 20),
  ),
  WarCodeEditor: j(
    head,
    pin(25, 12, 2),
    dot(32, 12, 2),
    dot(39, 12, 2),
    times(5, (i) => bar(23, 24 + i * 8, 5)),
    ink(36, 24, 20),
    bar(60, 24, 26),
    bar(44, 32, 18),
    ink(66, 32, 30),
    ink(52, 40, 16),
    bar(72, 40, 20),
    bar(44, 48, 36),
    ink(36, 56, 10),
  ),
  WarCodeEditor: j(
    head,
    times(5, (i) => bar(23, 24 + i * 8, 5)),
    ink(32, 24, 24),
    bar(60, 24, 20),
    bar(40, 32, 30),
    ink(32, 40, 14),
    bar(50, 40, 32),
    ink(84, 40, 2),
  ),
  WarCodeView: j(
    head,
    pin(25, 12, 2),
    times(5, (i) => bar(23, 24 + i * 8, 5)),
    ink(32, 24, 24),
    bar(60, 24, 20),
    bar(40, 32, 30),
    ink(76, 32, 16),
    ink(40, 40, 14),
    bar(58, 40, 28),
    bar(40, 48, 22),
    ink(66, 48, 20),
    bar(32, 56, 36),
  ),

  // Media & Documents
  WarFileUploader: j(
    'r 24 6 96 40 6',
    trace('M72 34V14M64 22l8-8 8 8'),
    bar(52, 38, 40),
    box(24, 52, 96, 14),
    bar(32, 55, 40),
    'r 32 60 80 3',
    'R 32 60 50 3',
  ),
  WarFileManager: j(
    head,
    line(52, 18, 52, 66),
    lines(24, 25, 22, 4, 10),
    ink(24, 11, 40),
    folder(62, 25),
    folder(84, 25),
    folder(106, 25),
    box(63, 44, 9, 13),
    box(85, 44, 9, 13),
    hot(107, 44, 9, 13),
  ),
  WarImageViewer: j(
    picture(30, 4, 84, 48),
    box(44, 56, 56, 12),
    lens(53, 61),
    path('M51 61h4M53 59v4M68 62h4'),
    trace('M84 62a4 4 0 1 0 2-4M85 55v4h4'),
  ),
  WarImageEditor: j(
    picture(24, 8, 96, 56),
    box(44, 20, 52, 32),
    path('M40 20h8M44 16v8M92 52h8M96 48v8'),
  ),
  WarImageComparer: j(
    picture(24, 8, 96, 56),
    shape('M24 8h48v56H24z'),
    mark(72, 4, 72, 68),
    pin(72, 36, 8),
    trace('M70 33l-3 3 3 3M74 33l3 3-3 3'),
  ),
  WarImageEditor: j(
    box(16, 6, 18, 60),
    times(3, (i) => (i ? dot : pin)(25, 17 + i * 19, 5)),
    picture(42, 6, 84, 60),
    trace('M58 12v44h52M50 20h52v44'),
  ),
  WarCarousel: j(
    box(18, 16, 14, 36),
    box(112, 16, 14, 36),
    picture(38, 6, 68, 48),
    path('M28 30l-4 4 4 4M116 30l4 4-4 4'),
    times(4, (i) => (i === 1 ? pin : dot)(57 + i * 10, 63, 2.5)),
  ),
  WarVideoPlayer: j(
    box(26, 4, 92, 64),
    pin(72, 28, 14),
    trace('M68 21l11 7-11 7z'),
    line(26, 52, 118, 52),
    play(32, 55),
    'r 48 58 62 3',
    'R 48 58 26 3',
    pin(74, 59.5, 3),
  ),
  WarAudioPlayer: j(
    box(18, 18, 108, 36),
    pin(34, 36, 10),
    trace('M31 31l8 5-8 5z'),
    times(18, (i) => {
      const h = [8, 14, 22, 12, 18, 26, 16, 10, 20][i % 9] ?? 8;
      return (i < 7 ? mark : line)(
        52 + i * 4,
        36 - h / 2,
        52 + i * 4,
        36 + h / 2,
      );
    }),
  ),
  WarPDFViewer: j(
    box(26, 4, 92, 64),
    box(26, 4, 22, 64),
    box(31, 10, 12, 16),
    hot(31, 30, 12, 16),
    box(31, 50, 12, 14),
    box(56, 10, 54, 58),
    hot(62, 16, 22, 10),
    ink(66, 20, 14),
    lines(62, 33, 42, 5, 7),
  ),
  WarDocumentViewer: j(
    shape('M44 4h42l14 14v50H44z'),
    path('M86 4v14h14'),
    ink(52, 14, 26),
    lines(52, 26, 40, 3, 7),
    cells(3, 2, 52, 48, 13, 7),
  ),
  WarChat: j(
    box(18, 4, 108, 64),
    box(26, 10, 54, 12),
    ink(30, 14, 30),
    hot(64, 26, 54, 12),
    ink(68, 30, 30),
    box(26, 42, 40, 10),
    box(26, 56, 92, 8),
    pin(110, 60, 2.5),
  ),
};

export const thumbOf = (name: string): string => {
  const drawing = THUMBNAILS[name];
  if (!drawing) throw new Error(`No thumbnail for component ${name}`);
  return drawing;
};
