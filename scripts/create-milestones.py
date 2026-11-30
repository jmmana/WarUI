#!/usr/bin/env python3
import pathlib, runpy, sys
sys.argv.append('--milestones-only')
runpy.run_path(str(pathlib.Path(__file__).with_name('bootstrap-roadmap.py')),run_name='__main__')
