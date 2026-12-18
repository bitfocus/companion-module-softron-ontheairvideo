import { CHOICES_ITEM_TYPE, CHOICES_POSITIONTYPE } from './choices.js'

export function getActions() {
	const actions = {}

	actions['play'] = {
		name: 'Play',
		options: [
			{
				type: 'textinput',
				label: 'Playlist (optional, name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: false,
				useVariables: true,
			},
			{
				type: 'textinput',
				label: 'Clip index/name (optional)',
				id: 'clip',
				tooltip: 'Enter an index (zero based) or name for a clip',
				default: '',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			const playlist = await this.parseVariablesInString(event.options.playlist)
			const clip = await this.parseVariablesInString(event.options.clip)
			let cmd = ''
			if (playlist == '') {
				cmd = `playback/play`
			} else {
				if (clip !== '') {
					cmd = `playlists/${playlist}/items/${clip}/play`
				} else {
					cmd = `playlists/${playlist}/play`
				}
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['playPosition'] = {
		name: 'Play clip at position',
		options: [
			{
				type: 'textinput',
				label: 'Playlist',
				id: 'playlist',
				default: '0',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: true,
				useVariables: true,
			},
			{
				type: 'textinput',
				label: 'Clip index/name (optional)',
				id: 'clip',
				tooltip: 'Enter an index (zero based) or name for a clip',
				default: '',
				required: false,
				useVariables: true,
			},
			{
				type: 'dropdown',
				label: 'Position type',
				id: 'type',
				choices: CHOICES_POSITIONTYPE,
			},
			{
				type: 'textinput',
				label: 'Time (timecode or seconds)',
				id: 'position',
				regex: '/^(\\d+(\\.\\d+)?)|([0-1][0-9]|[0-2][0-3]):([0-5][0-9]):([0-5][0-9])[:;]([0-6][0-9])$/',
				required: true,
			},
		],
		callback: async (event) => {
			const playlist = await this.parseVariablesInString(event.options.playlist)
			const clip = await this.parseVariablesInString(event.options.clip)
			const position = await this.parseVariablesInString(event.options.position)
			let cmd = ''
			switch (event.options.type) {
				case 'relativeTimecode':
					cmd = `playlists/${playlist}/items/${clip}/play?position_relative_timecode=${position}`
					break
				case 'mediaTimecode':
					cmd = `playlists/${playlist}/items/${clip}/play?position_media_timecode=${position}`
					break
				case 'relativeSeconds':
					cmd = `playlists/${playlist}/items/${clip}/play?position_relative_seconds=${position}`
					break
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['pause'] = {
		name: 'Pause',
		options: [
			{
				type: 'textinput',
				label: 'Playlist (optional, name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: false,
				useVariables: true,
			},
			{
				type: 'textinput',
				label: 'Clip index/name (optional)',
				id: 'clip',
				tooltip: 'Enter an index (zero based) or name for a clip',
				default: '',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			const playlist = await this.parseVariablesInString(event.options.playlist)
			const clip = await this.parseVariablesInString(event.options.clip)
			let cmd = ''
			if (playlist == '') {
				cmd = `playback/pause`
			} else {
				if (clip !== '') {
					cmd = `playlists/${playlist}/items/${clip}/pause`
				} else {
					cmd = `playlists/${playlist}/pause`
				}
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['pausePosition'] = {
		name: 'Pause clip at position',
		options: [
			{
				type: 'textinput',
				label: 'Playlist',
				id: 'playlist',
				default: '0',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: true,
				useVariables: true,
			},
			{
				type: 'textinput',
				label: 'Clip index/name (optional)',
				id: 'clip',
				tooltip: 'Enter an index (zero based) or name for a clip',
				default: '',
				required: false,
				useVariables: true,
			},
			{
				type: 'dropdown',
				label: 'Position type',
				id: 'type',
				choices: CHOICES_POSITIONTYPE,
			},
			{
				type: 'textinput',
				label: 'Time (timecode or seconds)',
				id: 'position',
				regex: '/([0-1][0-9]|[0-2][0-3]):([0-5][0-9]):([0-5][0-9])[:;]([0-6][0-9])|(\\d+(\\.\\d+)?)/',
				required: true,
			},
		],
		callback: async (event) => {
			const playlist = await this.parseVariablesInString(event.options.playlist)
			const clip = await this.parseVariablesInString(event.options.clip)
			const position = await this.parseVariablesInString(event.options.position)
			let cmd = ''
			switch (event.options.type) {
				case 'relativeTimecode':
					cmd = `playlists/${playlist}/items/${clip}/pause?position_relative_timecode=${position}`
					break
				case 'mediaTimecode':
					cmd = `playlists/${playlist}/items/${clip}/pause?position_media_timecode=${position}`
					break
				case 'relativeSeconds':
					cmd = `playlists/${playlist}/items/${clip}/pause?position_relative_seconds=${position}`
					break
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['resume'] = {
		name: 'Resume',
		options: [
			{
				type: 'textinput',
				label: 'Playlist (optional, name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			let playlist = await this.parseVariablesInString(event.options.playlist)
			let cmd = ''
			if (playlist == '') {
				cmd = `playback/resume`
			} else {
				cmd = `playlists/${playlist}/resume`
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['stop'] = {
		name: 'Stop',
		options: [
			{
				type: 'textinput',
				label: 'Playlist (optional, name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			let playlist = await this.parseVariablesInString(event.options.playlist)
			let cmd = ''
			if (playlist == '') {
				cmd = `playback/stop`
			} else {
				cmd = `playlists/${playlist}/stop`
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['skipNext'] = {
		name: 'Skip to next clip',
		options: [
			{
				type: 'textinput',
				label: 'Playlist (optional, name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			let playlist = await this.parseVariablesInString(event.options.playlist)
			let cmd = ''
			if (playlist == '') {
				cmd = `playback/skip_next`
			} else {
				cmd = `playlists/${playlist}/skip_next`
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['skipPrevious'] = {
		name: 'Skip to previous clip',
		options: [
			{
				type: 'textinput',
				label: 'Playlist (optional, name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			let playlist = await this.parseVariablesInString(event.options.playlist)
			let cmd = ''
			if (playlist == '') {
				cmd = `playback/skip_previous`
			} else {
				cmd = `playlists/${playlist}/skip_previous`
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['gotoEndMinus'] = {
		name: 'Goto (end minus)',
		options: [
			{
				type: 'number',
				label: 'Time to end of clip (seconds)',
				id: 'tMinus',
				default: 30,
				required: true,
			},
		],
		callback: async (event) => {
			const playback = await this.getPlaybackStatus()
			if (!playback) return

			const { playlist_index: playlist, item_index: clip, item_duration: duration } = playback
			const status = (playback.playback_status || playback.item_playback_status || '').toLowerCase()
			if (status !== 'playing' && status !== 'paused' && status !== 'pause') return
			if (!Number.isInteger(playlist) || playlist < 0 || !Number.isInteger(clip) || clip < 0) return
			if (!Number.isFinite(duration) || event.options.tMinus == null) return

			const position = duration - event.options.tMinus
			if (!Number.isFinite(position)) return
			const mode = status === 'playing' ? 'play' : 'pause'
			const cmd = `playlists/${playlist}/items/${clip}/${mode}?position_relative_seconds=${Math.max(0, position)}`
			await this.sendGetRequest(cmd)
		},
	}
	actions['updatePlaylists'] = {
		name: 'Update playlist info',
		options: [],
		callback: async (_event) => {
			this.getPlaylists()
		},
	}
	actions['joinInProgress'] = {
		name: 'Join In Progress',
		options: [
			{
				type: 'textinput',
				label: 'Playlist (optional, name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: false,
				useVariables: true,
			},
			{
				type: 'textinput',
				label: 'Clip (optional, index/UID)',
				id: 'clip',
				tooltip: 'Enter an index (zero based) or UID for a clip',
				default: '',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			const playlist = await this.parseVariablesInString(event.options.playlist)
			const clip = await this.parseVariablesInString(event.options.clip)
			let cmd = ''
			if (playlist == '') {
				cmd = `playback/join_in_progress`
			} else {
				if (clip !== '') {
					cmd = `playlists/${playlist}/items/${clip}/join_in_progress`
				} else {
					cmd = `playlists/${playlist}/join_in_progress`
				}
			}
			await this.sendGetRequest(cmd)
		},
	}
	actions['gpiTrigger'] = {
		name: 'Toggle Virtual GPI',
		options: [
			{
				type: 'number',
				label: 'GPI Input',
				id: 'input',
				default: 1,
				min: 1,
				max: 25,
				required: true,
				tooltip: 'GPI input number (1-25)',
			},
		],
		callback: async (event) => {
			const cmd = `playback/gpi_trigger?input=${event.options.input}`
			await this.sendGetRequest(cmd)
		},
	}
	actions['cueTrigger'] = {
		name: 'Cue Trigger (Space Bar)',
		options: [],
		callback: async (_event) => {
			await this.sendGetRequest('playback/cue_trigger')
		},
	}
	actions['cgPlay'] = {
		name: 'CG Project - Play',
		options: [
			{
				type: 'dropdown',
				label: 'CG Project',
				id: 'project',
				default: '',
				choices: this.cgProjects.map((project) => ({ id: project.id, label: project.label })),
				tooltip: 'Select a CG project',
				required: true,
			},
		],
		callback: async (event) => {
			await this.sendGetRequest(`playback/cg_projects/${event.options.project}/play`)
		},
	}
	actions['cgPause'] = {
		name: 'CG Project - Pause',
		options: [
			{
				type: 'dropdown',
				label: 'CG Project',
				id: 'project',
				default: '',
				choices: this.cgProjects.map((project) => ({ id: project.id, label: project.label })),
				tooltip: 'Select a CG project',
				required: true,
			},
		],
		callback: async (event) => {
			await this.sendGetRequest(`playback/cg_projects/${event.options.project}/pause`)
		},
	}
	actions['cgStop'] = {
		name: 'CG Project - Stop',
		options: [
			{
				type: 'dropdown',
				label: 'CG Project',
				id: 'project',
				default: '',
				choices: this.cgProjects.map((project) => ({ id: project.id, label: project.label })),
				tooltip: 'Select a CG project',
				required: true,
			},
		],
		callback: async (event) => {
			await this.sendGetRequest(`playback/cg_projects/${event.options.project}/stop`)
		},
	}
	actions['updateCGProjects'] = {
		name: 'Update CG projects info',
		options: [],
		callback: async (_event) => {
			this.getCGProjects()
		},
	}
	actions['runAction'] = {
		name: 'Run Action (AppleScript)',
		options: [
			{
				type: 'dropdown',
				label: 'Action',
				id: 'action',
				default: '',
				choices: (this.availableActions || []).map((action) => ({ id: action, label: action })),
				tooltip: 'Select an available action to run',
				required: true,
			},
			{
				type: 'textinput',
				label: 'Parameter (optional)',
				id: 'parameter',
				default: '',
				tooltip: 'Optional parameter to pass to the action',
				required: false,
				useVariables: true,
			},
		],
		callback: async (event) => {
			const parameter = await this.parseVariablesInString(event.options.parameter)
			const cmd = `actions/${event.options.action}/run?parameter=${encodeURIComponent(parameter)}`
			await this.sendGetRequest(cmd)
		},
	}
	actions['create item'] = {
		name: 'Create Item',
		options: [
			{
				type: 'dropdown',
				label: 'Item Type',
				id: 'type',
				default: '',
				choices: CHOICES_ITEM_TYPE,
				tooltip: 'Select type of item to create',
				required: true,
			},
			{
				type: 'textinput',
				label: 'Playlist (name/index)',
				id: 'playlist',
				default: '',
				tooltip: 'Enter an index (zero based) or name of a playlist',
				required: true,
				useVariables: true,
			},
			{
				type: 'number',
				label: 'Clip index (zero based)',
				id: 'clip',
				tooltip: 'Enter an index (zero based) for a clip',
				default: '',
				required: false,
				useVariables: true,
			},
			{
				type: 'textinput',
				label: 'Name (optional)',
				id: 'name',
				default: '',
				tooltip: 'Optional name for the item',
				required: false,
				useVariables: true,
			},
			{
				type: 'textinput',
				label: 'filePath',
				id: 'filePath',
				default: '',
				tooltip: 'file path for the item',
				required: false,
				useVariables: true,
				isvisible: (options) => options.type == '0',
			},
			{
				type: 'textinput',
				label: 'Live Source',
				id: 'liveSource',
				default: '',
				tooltip: 'Live source for the item',
				required: false,
				useVariables: true,
				isvisible: (options) => options.type == '4',
			},
			{
				type: 'number',
				label: 'Item duration (seconds)',
				id: 'Duration',
				tooltip: 'Item duration for the item',
				default: 60,
				min: 1,
				max: 1800,
				required: false,
				useVariables: true,
				isvisible: (options) => options.type == '4' || options.type == '5',
			},
			{
				type: 'textinput',
				label: 'Stream URL',
				id: 'streamURL',
				default: '',
				tooltip: 'Stream URL for the item',
				required: false,
				useVariables: true,
				isvisible: (options) => options.type == '5',
			},
		],
		callback: async (event) => {
			const playlist = await this.parseVariablesInString(event.options.playlist)
			const clip = await this.parseVariablesInString(event.options.clip)
			let cmd = ''
			if (clip !== '') {
				cmd = `playlists/${playlist}/items/${clip}`
			} else {
				cmd = `playlists/${playlist}/items`
			}
			let body = {}
			switch (event.options.type) {
				case '0':
					// Clip
					if (event.options.name !== '') {
						body = {
							clip_type: '0',
							name: event.options.name,
							url: event.options.filePath,
						}
					} else {
						body = {
							clip_type: '0',
							url: event.options.filePath,
						}
					}
					break
				case '3':
					// Comment
					if (event.options.name !== '') {
						body = {
							clip_type: '3',
							name: event.options.name,
						}
					} else {
						body = {
							clip_type: '3',
						}
					}
					break
				case '4':
					// Live
					if (event.options.name !== '') {
						body = {
							clip_type: '4',
							name: event.options.name,
							live_source_name: event.options.liveSource,
							duration: event.options.Duration,
						}
					} else {
						body = {
							clip_type: '4',
							live_source_name: event.options.liveSource,
							duration: event.options.Duration,
						}
					}
					break
				case '5':
					// Stream
					if (event.options.name !== '') {
						body = {
							clip_type: '5',
							name: event.options.name,
							url: event.options.streamURL,
							duration: event.options.Duration,
						}
					} else {
						body = {
							clip_type: '5',
							url: event.options.streamURL,
							duration: event.options.Duration,
						}
					}
					break
			}
			await this.sendPostRequest(cmd, body)
		},
	}

	return actions
}
