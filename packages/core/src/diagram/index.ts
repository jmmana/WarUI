export {
  DiagramModel,
  DiagramModelError,
  createDiagramModel,
  type DiagramConnector,
  type DiagramConnectorLabel,
  type DiagramConnectorStyle,
  type DiagramDecorator,
  type DiagramDecoratorShape,
  type DiagramCornerRadius,
  type DiagramCornerRadiusValue,
  type DiagramEndpoint,
  type DiagramJsonValue,
  type DiagramModelSnapshot,
  type DiagramNode,
  type DiagramNodePath,
  type DiagramPoint,
  type DiagramPort,
  type DiagramPortDirection,
  type DiagramRect,
} from './model.js';
export {
  DiagramCommandStack,
  createDiagramCommandStack,
  type DiagramCommand,
  type DiagramCommandStackOptions,
} from './commands.js';
export {
  assertDiagramViewport,
  calculateDiagramEdgePan,
  constrainDiagramViewport,
  createDiagramViewport,
  ensureDiagramRectVisible,
  getDiagramContentBounds,
  getDiagramVisibleNodes,
  diagramModelToScreen,
  diagramScreenToModel,
  fitDiagramViewportToRect,
  fitDiagramViewportToSelection,
  getDiagramVisibleRect,
  panDiagramViewport,
  resizeDiagramViewport,
  zoomDiagramViewportAt,
  type DiagramFitOptions,
  type DiagramViewportState,
  type DiagramZoomLimits,
} from './viewport.js';
export {
  createDiagramViewportHistory,
  DiagramViewportHistory,
} from './navigation.js';
export {
  deserializeDiagram,
  DIAGRAM_SERIALIZATION_VERSION,
  DiagramSerializationError,
  serializeDiagram,
  validateDiagramDocument,
  type DiagramValidationIssue,
  type DiagramValidationOptions,
  type DiagramDocument,
  type DiagramDocumentV1,
} from './serialization.js';
export {
  DIAGRAM_PATH_MAX_LENGTH,
  DiagramPathError,
  flattenDiagramPath,
  formatDiagramPath,
  getDiagramPathBounds,
  parseDiagramPath,
  scaleDiagramPath,
  validateDiagramPath,
  type DiagramPathCommand,
} from './path.js';
export {
  basicDiagramShapes,
  DIAGRAM_DEFAULT_NODE_SIZE,
  DIAGRAM_DEFAULT_SHAPE,
  DiagramShapeError,
  DiagramShapeRegistry,
  diagramShapes,
  getDiagramNodeGeometry,
  getDiagramShapeAnchors,
  intersectDiagramShapeOutline,
  normalizeDiagramNode,
  resolveDiagramCornerRadius,
  resolveDiagramNodeSize,
  resolveDiagramShapeParams,
  type DiagramLazyShapeSet,
  type DiagramNodeGeometry,
  type DiagramNodeInput,
  type DiagramNodeSize,
  type DiagramResolvedShape,
  type DiagramShapeAnchor,
  type DiagramShapeContext,
  type DiagramShapeDefinition,
  type DiagramShapeInfo,
  type DiagramShapeMeta,
  type DiagramShapeParam,
  type DiagramShapeSet,
} from './shapes.js';
export {
  DIAGRAM_NODE_STATES,
  DiagramPatternRegistry,
  diagramPatterns,
  normalizeDiagramDashArray,
  normalizeDiagramGradient,
  normalizeDiagramShadow,
  resolveDiagramNodeStyle,
  sanitizeDiagramPaint,
  type DiagramFill,
  type DiagramGradientFill,
  type DiagramGradientStop,
  type DiagramNodeAppearance,
  type DiagramNodeState,
  type DiagramNodeStyle,
  type DiagramPatternDefinition,
  type DiagramPatternFill,
  type DiagramResolvedStyle,
  type DiagramShadow,
  type DiagramStyleLayers,
  type DiagramStyleSource,
} from './style.js';
export {
  DIAGRAM_DASH_PRESETS,
  DIAGRAM_DECORATOR_SHAPES,
  getDiagramDecorator,
  getDiagramPointAlongRoute,
  getDiagramPolylinePath,
  getDiagramSideToward,
  groupDiagramParallelConnectors,
  resolveDiagramDash,
  routeDiagramConnector,
  routeDiagramOrthogonal,
  type DiagramDecoratorGeometry,
  type DiagramRoute,
  type DiagramRouteEnd,
  type DiagramRouteOptions,
  type DiagramRouteType,
  type DiagramSide,
} from './edges.js';
export {
  ER_CARDINALITIES,
  ER_HEADER_HEIGHT,
  ER_NODE_TYPE,
  ER_ROW_HEIGHT,
  ER_SQL_TYPES,
  applyErRelationship,
  createErRelationship,
  type ErRelationshipOptions,
  createErTableNode,
  createErDiagram,
  type ErDiagramInput,
  type ErEntity,
  type ErEntityAttribute,
  type ErEntityRelationship,
  erCardinalityOf,
  erColumnPorts,
  erColumnsOf,
  erPortPoint,
  erTableHeight,
  exportErSql,
  layoutErTables,
  refreshErTableNode,
  validateErRelationship,
  type DiagramTableOptions,
  type ErCardinality,
  type ErColumn,
  type ErTable,
} from './er.js';
export {
  DIAGRAM_SEARCH_MAX_QUERY,
  findDiagramElements,
  matchesDiagramText,
  stepDiagramMatch,
  type DiagramSearchOptions,
} from './search.js';
export {
  DiagramSpatialIndex,
  buildDiagramSpatialIndex,
  getDiagramConnectorBounds,
  queryDiagramVisible,
  type DiagramVisibleElements,
} from './spatial.js';
export {
  navigateDiagramDirection,
  orderDiagramItems,
  stepDiagramOrder,
  type DiagramDirection,
  type DiagramNavItem,
} from './a11y.js';
export {
  DIAGRAM_TOKENS,
  diagramContrastRatio,
  normalizeDiagramTheme,
  type DiagramThemeName,
  type DiagramToken,
  type DiagramTokenCategory,
} from './theme.js';
export {
  DEFAULT_EDGE_FIELDS,
  DEFAULT_NODE_FIELDS,
  bindDiagramData,
  readDiagramPath,
  reconcileDiagramData,
  type DiagramBindingInput,
  type DiagramBindingResult,
  type DiagramEdgeFields,
  type DiagramNodeFields,
  type DiagramReconcileMode,
  type DiagramReconcileResult,
} from './binding.js';
export {
  layoutDiagram,
  registerDiagramLayout,
  getDiagramLayoutNames,
  type DiagramLayoutPlugin,
  type DiagramLayoutAlignment,
  type DiagramLayoutOptions,
  type DiagramLayoutOrientation,
  type DiagramLayoutType,
  type DiagramRankAssignment,
  type DiagramViewportAfter,
} from './layout.js';

export {
  diagramLabelAccessibility,
  diagramNodeLabels,
  estimateDiagramLabelWidth,
  getDiagramLabel,
  placeDiagramLabel,
  type DiagramLabelAnchor,
  type DiagramLabelPlacement,
  type DiagramLabelStyle,
  type DiagramNodeLabel,
} from './labels.js';

export * from './transform.js';

export * from './ports.js';
export {
  DEFAULT_DIAGRAM_LAYER,
  addDiagramLayer,
  arrangeDiagramOrder,
  createDiagramLayer,
  diagramLayersToJson,
  diagramNodeLayer,
  diagramNodeOpacity,
  isDiagramNodeLocked,
  isDiagramNodeVisible,
  normalizeDiagramLayers,
  removeDiagramLayer,
  renameDiagramLayer,
  reorderDiagramLayer,
  sortDiagramNodesByLayer,
  updateDiagramLayer,
  type DiagramArrange,
  type DiagramLayer,
} from './layers.js';
export {
  DIAGRAM_GROUP_HEADER,
  DIAGRAM_GROUP_PADDING,
  DIAGRAM_COLLAPSED_SIZE,
  getDiagramChildren,
  getDiagramDescendants,
  getDiagramParent,
  layoutDiagramGroups,
  validateDiagramParent,
  type DiagramGroupIssue,
  type DiagramGroupLayout,
  type DiagramGroupOptions,
} from './groups.js';
export {
  DIAGRAM_MAX_EXPORT_PIXELS,
  DiagramExportError,
  escapeDiagramXml,
  namespaceDiagramSvgIds,
  readDiagramPngDpi,
  resolveDiagramRasterSize,
  setDiagramPngDpi,
  type DiagramRasterOptions,
  type DiagramRasterSize,
} from './export.js';
export * from './animation.js';
export * from './i18n.js';
export * from './label-text.js';
export * from './theming.js';
export * from './anchors.js';
export {
  DiagramIconRegistry,
  diagramAutoSize,
  diagramChangeShape,
  diagramContentRegion,
  diagramHitTestNode,
  diagramIconLayout,
  diagramIcons,
  diagramImageFitRect,
  diagramImageView,
  diagramLabelRotation,
  diagramLockAspectRatio,
  diagramModelPointToNode,
  diagramNodePointToModel,
  diagramParseNodeContent,
  diagramRenderTemplate,
  diagramSanitizeHtml,
  diagramSerializeNodeContent,
  diagramShapeCatalog,
  type DiagramContentPadding,
  type DiagramIconLayout,
  type DiagramImageFit,
  type DiagramImageStatus,
  type DiagramNodeContentJson,
  type DiagramNodeTransformOptions,
  type DiagramShapeCatalogEntry,
} from './node-content.js';
export {
  DIAGRAM_ROUTES_VERSION,
  diagramAddWaypoint,
  diagramBezierHandles,
  diagramBezierPath,
  diagramBundleConnectors,
  diagramBundleOffsets,
  diagramFlowDashOffset,
  diagramLineJumps,
  diagramMarkersAlong,
  diagramMoveOrthogonalSegment,
  diagramReconnect,
  diagramRemoveWaypoint,
  diagramRerouteOnMove,
  diagramRestoreRoutes,
  diagramRouteAroundObstacles,
  diagramSerializeRoutes,
  diagramSnapToPort,
  diagramValidateConnection,
  type DiagramConnectionRules,
  type DiagramConnectionVerdict,
  type DiagramJumpStyle,
  type DiagramPortTarget,
  type DiagramReroutePolicy,
  type DiagramRoutesDocument,
} from './edge-tools.js';
export {
  DIAGRAM_ANNOTATIONS_VERSION,
  DIAGRAM_FORMAT_SHORTCUTS,
  DIAGRAM_NOTE_COLOR_TOKENS,
  DiagramLabelEditSession,
  DiagramTextHistory,
  diagramAnnotationAria,
  diagramAnnotationPosition,
  diagramBreakMode,
  diagramCalloutTail,
  diagramCreateNote,
  diagramEditorKeyAction,
  diagramEditorLines,
  diagramLabelBox,
  diagramLabelDragOffset,
  diagramParseRichText,
  diagramResizeNote,
  diagramRestoreAnnotations,
  diagramRichTextToPlain,
  diagramSerializeAnnotations,
  diagramTextDirection,
  diagramToggleMark,
  diagramWritingMode,
  type DiagramAnnotation,
  type DiagramAttachMode,
  type DiagramCallout,
  type DiagramLabelBoxStyle,
  type DiagramNewlineKey,
  type DiagramRichMark,
  type DiagramRichRun,
} from './annotations.js';
export {
  DiagramPortIndex,
  diagramAttachmentPoint,
  diagramDynamicPort,
  diagramPlanReconnect,
  diagramPortLOD,
  diagramPruneDynamicPorts,
  type DiagramAttachmentMode,
  type DiagramIndexedPort,
  type DiagramPortDetail,
  type DiagramReconnectPlan,
} from './attachment.js';
export {
  diagramLayoutAsync,
  diagramLayoutReadingOrder,
  diagramLayoutSummary,
  diagramLayoutWorkerHandler,
  diagramNestedLayout,
  diagramSubtreeLayout,
  type DiagramAsyncLayoutResult,
  type DiagramLayoutRequest,
  type DiagramLayoutRunner,
  type DiagramNestedLayoutResult,
} from './layout-advanced.js';
export * from './palette.js';
export * from './group-tools.js';
export * from './snapping.js';
export * from './regions.js';
export * from './history.js';
export * from './keymap.js';
export * from './clipboard.js';
export * from './data-binding.js';
export * from './io.js';
export * from './diagram-types.js';
export * from './minimap.js';
export * from './validation.js';
export * from './contextual-ui.js';
export * from './api.js';
export * from './performance.js';
export * from './motion-effects.js';
export * from './keyboard-a11y.js';
export * from './locale-theme.js';
export * from './collab.js';
export * from './security.js';
export * from './testing.js';
export * from './integration.js';
export * from './extensibility.js';
