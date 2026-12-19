import got, { Options } from 'got'

/**
 * Update the available static and dynamic variable definitions.
 */
export function updateVariableDefinitions() {
	this.log('debug', 'Running updateVariableDefinitions')
	const variables = []

	// system info vars:
	variables.push({
		name: 'Application Version',
		variableId: 'applicationVersion',
	})
	variables.push({
		name: 'macOS Version',
		variableId: 'macOSVersion',
	})
	variables.push({
		name: 'Computer Name',
		variableId: 'computerName',
	})

	// playback status vars:
	variables.push({
		name: 'Playback status',
		variableId: 'playbackStatus',
	})
	variables.push({
		name: 'Active playlist index',
		variableId: 'activePlaylist',
	})
	variables.push({
		name: 'Active playlist name',
		variableId: 'activePlaylistName',
	})
	variables.push({
		name: 'Active playlist duration',
		variableId: 'playlistDuration',
	})
	variables.push({
		name: 'Active playlist elapsed',
		variableId: 'playlistElapsed',
	})
	variables.push({
		name: 'Active playlist remaining',
		variableId: 'playlistRemaining',
	})
	variables.push({
		name: 'Active clip index',
		variableId: 'activeClip',
	})
	variables.push({
		name: 'Active clip name',
		variableId: 'activeClipName',
	})
	variables.push({
		name: 'Active clip thumbnail',
		variableId: 'activeClipThumbnail',
	})
	variables.push({
		name: 'Clip duration',
		variableId: 'clipDuration',
	})
	variables.push({
		name: 'Clip elapsed',
		variableId: 'clipElapsed',
	})
	variables.push({
		name: 'Clip remaining',
		variableId: 'clipRemaining',
	})
	variables.push({
		name: 'Story Page',
		variableId: 'storyPage',
	})
	variables.push({
		name: 'Story Name',
		variableId: 'storyName',
	})
	variables.push({
		name: "clip file path",
		variableId: "clipFilePath",
	})
	variables.push({
		name: "clip file name",
		variableId: "clipFileName",
	})

	// next live variables (from WebSocket):
	variables.push({
		name: 'Next live clip name',
		variableId: 'nextLiveName',
	})
	variables.push({
		name: 'Time until next live',
		variableId: 'remainingUntilNextLive',
	})

	// CG project variables (dynamically created per project):
	this.cgProjects.forEach((project, index) => {
		variables.push({
			name: `CG ${index} Name`,
			variableId: `cg_${index}_name`,
		})
		variables.push({
			name: `CG ${project.label} Status`,
			variableId: `cg_${index}_status`,
		})
	})

	// playlist variables:
	this.playlists.forEach((playlist, pIndex) => {
		// this.debug('Playlist:', playlist)
		variables.push({
			name: `Playlist ${pIndex}`,
			variableId: `playlist_${pIndex}`,
		})
		for (const setting of ['cue', 'loop', 'chain']) {
			variables.push({
				name: `Playlist ${pIndex} ${setting}`,
				variableId: `playlist_${pIndex}_${setting}`,
			})
		}
		playlist.clips.forEach((_clip, index) => {
			variables.push({
				name: `Playlist ${pIndex} Clip ${index}`,
				variableId: `clip_${pIndex}_${index}`,
			})
			variables.push({
				name: `Playlist ${pIndex} Clip ${index} duration`,
				variableId: `clipDuration_${pIndex}_${index}`,
			})
			variables.push({
				name: `Playlist ${pIndex} Clip ${index} thumbnail`,
				variableId: `clipThumbnail_${pIndex}_${index}`,
			})
		})
	})

	this.setVariableDefinitions(variables)
	this.updatePlaylistVariables()
}

/**
 * Update the values of system info variables.
 */
export function updateInfoVariables(info) {
	let list = {}
	list['applicationVersion'] = info.application_version || '-'
	list['macOSVersion'] = info.mac_os_version || '-'
	list['computerName'] = info.computer_name || '-'
	this.setVariableValues(list)
}

/**
 * Update the values of static status variables.
 */
export function updateStatusVariables(status) {
	//	this.log('debug', 'Running updateStatusVariables')
	let list = {}
	list['playbackStatus'] = status.playback_status
	list['activePlaylist'] = status.playlist_index == undefined ? '-' : status.playlist_index
	list['activePlaylistName'] = status.playlist_display_name == undefined ? '-' : status.playlist_display_name
	list['activeClip'] = status.item_index == undefined ? '-' : status.item_index
	list['activeClipName'] = status.item_display_name == undefined ? '-' : status.item_display_name
	if (typeof status.playlist_duration === 'number' && !Number.isNaN(status.playlist_duration)) {
		this.currentPlaylistDuration = status.playlist_duration
	}
	list['playlistDuration'] = status.playlist_duration == undefined ? '-' : renderTime(status.playlist_duration)
	list['playlistElapsed'] = status.playlist_elapsed == undefined ? '-' : renderTime(status.playlist_elapsed)
	list['playlistRemaining'] = status.playlist_remaining == undefined ? '-' : renderTime(status.playlist_remaining)
	list['clipDuration'] = status.item_duration == undefined ? '-' : renderTime(status.item_duration)
	list['clipElapsed'] = status.item_elapsed == undefined ? '-' : renderTime(status.item_elapsed)
	list['clipRemaining'] = status.item_remaining == undefined ? '-' : renderTime(status.item_remaining)
	list['storyPage'] = status.item_story_page == undefined ? '-' : status.item_story_page
	list['storyName'] = status.item_story_name == undefined ? '-' : status.item_story_name
	list['clipFilePath'] = status.item_media_url == undefined ? '-' : status.item_media_url
	list['clipFileName'] = status.item_filename == undefined ? '-' : status.item_filename
	this.setVariableValues(list)
	void this.updateActiveClipThumbnail(status.item_unique_id, status)
}

export async function updateActiveClipThumbnail(itemId, status) {
	const key =
		itemId ||
		(status?.playlist_index != null && status.item_index != null
			? `${status.playlist_index}:${status.item_index}`
			: undefined)
	if (!key) {
		this.activeThumbnailRequest = undefined
		if (this.getVariableValue('activeClipThumbnail')) this.setVariableValues({ activeClipThumbnail: '' })
		return
	}

	const previous = this.activeThumbnailRequest
	if (previous?.key === key && Date.now() < previous.retryAt) return
	const request = { key, retryAt: Infinity }
	this.activeThumbnailRequest = request
	if (previous?.key !== key) this.setVariableValues({ activeClipThumbnail: '' })

	let thumbnail
	try {
		const playback =
			status ?? (await got(this.pollCmd, { timeout: { request: 2000 }, retry: { limit: 0 } }, this.gotOptions)).body
		if (this.activeThumbnailRequest !== request) return
		const { playlist_index: playlistIndex, item_index: clipIndex, item_unique_id: activeItemId } = playback
		if ((!itemId || activeItemId === itemId) && playlistIndex != null && clipIndex != null) {
			// Playback indexes can differ from positions in the playlist item cache.
			thumbnail = await getClipThumbnail(playlistIndex, clipIndex, thumbnailOptions(this.gotOptions))
		}
	} catch (error) {
		this.log('debug', `Failed to fetch active clip thumbnail: ${error.message}`)
	}

	if (this.activeThumbnailRequest !== request) return
	if (thumbnail) this.setVariableValues({ activeClipThumbnail: thumbnail })
	else request.retryAt = Date.now() + 5000
}

/**
 * Update the values of dynamic playlist variables.
 */
export function updatePlaylistVariables() {
	this.log('debug', 'Running updatePlaylistVariables')
	let list = {}
	this.playlists.forEach((playlist, pIndex) => {
		this.log('debug', `Updating variables for playlist ${pIndex}: ${playlist.id}`)
		list[`playlist_${pIndex}`] = playlist.label
		for (const setting of ['cue', 'loop', 'chain']) list[`playlist_${pIndex}_${setting}`] = playlist[setting]
		//	this.setVariable(`playlist_${pIndex}`, playlist.label)
		playlist.clips.forEach((clip, index) => {
			const sec = this.clipSeconds(clip)
			this.log('debug', `-- Updating variables for clip ${index}: ${clip.name}, duration: ${sec}`)
			list[`clip_${pIndex}_${index}`] = clip.name
			list[`clipDuration_${pIndex}_${index}`] = renderTime(sec)
			//		this.setVariable(`clip_${pIndex}_${index}`, clip)
		})
	})
	this.setVariableValues(list)
	this.checkFeedbacks('playlistCue')
	loadPlaylistThumbnails.call(this)
}

export function renderTime(seconds) {
	const s = Math.max(0, seconds || 0)
	let time = new Date(null)
	time.setSeconds(s)
	let timeStr = time.toISOString().substring(11, 19)
	return timeStr.startsWith('00') ? timeStr.substring(3, 8) : timeStr
}

/*
 * Load clip thumbnails for all clips into variables
 * Async so as not to delay setting all other variables
 */
export async function loadPlaylistThumbnails() {
	this.log('debug', 'Updating playlist thumbnails')
	const playlists = this.playlists
	const imageOptions = thumbnailOptions(this.gotOptions)
	const list = {}
	for (const [pIndex, playlist] of playlists.entries()) {
		for (const [index, clip] of playlist.clips.entries()) {
			const variableId = `clipThumbnail_${pIndex}_${index}`
			list[variableId] = ''
			try {
				list[variableId] = await getClipThumbnail(playlist.id, clip.unique_id || index, imageOptions)
			} catch (error) {
				this.log('warn', `Failed to fetch thumbnail: ${error.message}`)
			}
			if (this.playlists !== playlists) return
		}
	}
	this.setVariableValues(list)
}

function thumbnailOptions(options) {
	return new Options({
		prefixUrl: options.prefixUrl,
		responseType: 'buffer',
		throwHttpErrors: false,
		timeout: { request: 3000 },
		retry: { limit: 0 },
	})
}

async function getClipThumbnail(playlist, item, options) {
	const path = `playlists/${encodeURIComponent(playlist)}/items/${encodeURIComponent(item)}/thumbnail`
	const response = await got(path, undefined, options)
	return response.statusCode === 200 && response.body.length > 0
		? `data:image/jpeg;base64,${response.body.toString('base64')}`
		: ''
}
