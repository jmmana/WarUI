# Motion tokens and reduced motion (GRID-A25-F22)

The grid animates only the row background. Its timing comes from
`--war-motion-duration-fast` (80ms) and `--war-motion-easing-standard`
(linear), and it runs only without `prefers-reduced-motion`. Put
`data-war-motion="reduced"` on an ancestor to turn it off, or
`data-war-motion="full"` to keep it even when the system asks for less motion;
use `full` only for an explicit choice of the user.
