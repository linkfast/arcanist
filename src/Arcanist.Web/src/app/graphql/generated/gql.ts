/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment ScanJobFields on ScanJob {\n    id\n    libraryId\n    kind\n    status\n    requestedAt\n    startedAt\n    finishedAt\n    filesSeen\n    filesAdded\n    filesUpdated\n    filesMissing\n    errors\n    errorCode\n    progress {\n      phase\n      filesFound\n      filesToRead\n      filesRead\n    }\n  }\n": typeof types.ScanJobFieldsFragmentDoc,
    "\n  query ServerInfo {\n    serverInfo {\n      name\n      version\n      apiVersion\n      sourceUrl\n    }\n  }\n": typeof types.ServerInfoDocument,
    "\n  query Overview {\n    libraries {\n      id\n    }\n    artists(first: 1) {\n      totalCount\n    }\n    albums(first: 1) {\n      totalCount\n    }\n    tracks(first: 1) {\n      totalCount\n    }\n  }\n": typeof types.OverviewDocument,
    "\n  query Libraries {\n    libraries {\n      id\n      name\n      visibleToAll\n      scanIntervalMinutes\n      watchForChanges\n      createdAt\n      lastScanAt\n      disabled\n      personal\n      sharedBy\n      managedBy\n      sources {\n        id\n        kind\n        location\n      }\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n": typeof types.LibrariesDocument,
    "\n  mutation CreateLibrary($input: CreateLibraryInput!) {\n    createLibrary(input: $input) {\n      id\n    }\n  }\n": typeof types.CreateLibraryDocument,
    "\n  mutation UpdateLibrary($id: ID!, $input: UpdateLibraryInput!) {\n    updateLibrary(id: $id, input: $input) {\n      id\n    }\n  }\n": typeof types.UpdateLibraryDocument,
    "\n  mutation DeleteLibrary($id: ID!) {\n    deleteLibrary(id: $id)\n  }\n": typeof types.DeleteLibraryDocument,
    "\n  mutation AddLibrarySource($libraryId: ID!, $input: LibrarySourceInput!) {\n    addLibrarySource(libraryId: $libraryId, input: $input) {\n      id\n    }\n  }\n": typeof types.AddLibrarySourceDocument,
    "\n  mutation RemoveLibrarySource($id: ID!) {\n    removeLibrarySource(id: $id) {\n      id\n    }\n  }\n": typeof types.RemoveLibrarySourceDocument,
    "\n  fragment LibrarySourceMoveFields on LibrarySourceMove {\n    sourceId\n    libraryId\n    from\n    to\n    keepOriginals\n    phase\n    filesDone\n    filesTotal\n    bytesDone\n    bytesTotal\n    startedAt\n    finishedAt\n    errorCode\n  }\n": typeof types.LibrarySourceMoveFieldsFragmentDoc,
    "\n  query LibrarySourceMoves {\n    librarySourceMoves {\n      ...LibrarySourceMoveFields\n    }\n  }\n": typeof types.LibrarySourceMovesDocument,
    "\n  mutation MoveLibrarySource($id: ID!, $input: MoveLibrarySourceInput!) {\n    moveLibrarySource(id: $id, input: $input) {\n      ...LibrarySourceMoveFields\n    }\n  }\n": typeof types.MoveLibrarySourceDocument,
    "\n  query ServerDirectories($path: String) {\n    serverDirectories(path: $path) {\n      path\n      parent\n      directories {\n        name\n        path\n        isHidden\n      }\n    }\n  }\n": typeof types.ServerDirectoriesDocument,
    "\n  mutation CreateServerDirectory($input: CreateServerDirectoryInput!) {\n    createServerDirectory(input: $input) {\n      name\n      path\n      isHidden\n    }\n  }\n": typeof types.CreateServerDirectoryDocument,
    "\n  query ScanJobs($libraryId: ID, $limit: Int) {\n    scanJobs(libraryId: $libraryId, limit: $limit) {\n      ...ScanJobFields\n    }\n  }\n": typeof types.ScanJobsDocument,
    "\n  mutation StartScan($libraryId: ID!, $full: Boolean!) {\n    startScan(libraryId: $libraryId, full: $full) {\n      ...ScanJobFields\n    }\n  }\n": typeof types.StartScanDocument,
    "\n  mutation CancelScan($id: ID!) {\n    cancelScan(id: $id)\n  }\n": typeof types.CancelScanDocument,
    "\n  subscription ScanJobUpdated {\n    scanJobUpdated {\n      ...ScanJobFields\n    }\n  }\n": typeof types.ScanJobUpdatedDocument,
    "\n  fragment UserFields on UserAccount {\n    id\n    userName\n    displayName\n    role\n    permissions\n    isDisabled\n    createdAt\n    lastLoginAt\n    libraryIds\n    readOnlyLibraryIds\n    hasSecondFactor\n    pendingApproval\n  }\n": typeof types.UserFieldsFragmentDoc,
    "\n  query Users {\n    users {\n      ...UserFields\n    }\n    libraries {\n      id\n      name\n      visibleToAll\n      personal\n    }\n  }\n": typeof types.UsersDocument,
    "\n  mutation CreateUser($input: CreateUserInput!) {\n    createUser(input: $input) {\n      id\n    }\n  }\n": typeof types.CreateUserDocument,
    "\n  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {\n    updateUser(id: $id, input: $input) {\n      id\n    }\n  }\n": typeof types.UpdateUserDocument,
    "\n  mutation SetUserLibraries($id: ID!, $input: SetUserLibrariesInput!) {\n    setUserLibraries(id: $id, input: $input) {\n      id\n      libraryIds\n      readOnlyLibraryIds\n    }\n  }\n": typeof types.SetUserLibrariesDocument,
    "\n  mutation ResetUserPassword($id: ID!, $input: ResetUserPasswordInput!) {\n    resetUserPassword(id: $id, input: $input)\n  }\n": typeof types.ResetUserPasswordDocument,
    "\n  mutation DeleteUser($id: ID!) {\n    deleteUser(id: $id)\n  }\n": typeof types.DeleteUserDocument,
    "\n  mutation ApproveUser($id: ID!, $input: ApproveUserInput) {\n    approveUser(id: $id, input: $input) {\n      ...UserFields\n    }\n  }\n": typeof types.ApproveUserDocument,
    "\n  query Invitations($all: Boolean) {\n    invitations(all: $all) {\n      id\n      note\n      createdAt\n      expiresAt\n      state\n      createdBy\n      usedBy\n    }\n    sharing {\n      ...SharingFields\n    }\n  }\n": typeof types.InvitationsDocument,
    "\n  mutation CreateInvitation($input: CreateInvitationInput) {\n    createInvitation(input: $input) {\n      id\n      code\n      url\n      serverUrl\n      expiresAt\n      signupAllowed\n    }\n  }\n": typeof types.CreateInvitationDocument,
    "\n  mutation RevokeInvitation($id: ID!) {\n    revokeInvitation(id: $id)\n  }\n": typeof types.RevokeInvitationDocument,
    "\n  query MySessions {\n    mySessions {\n      id\n      deviceName\n      userAgent\n      ipAddress\n      createdAt\n      lastSeenAt\n      expiresAt\n      isCurrent\n    }\n  }\n": typeof types.MySessionsDocument,
    "\n  mutation RevokeMySession($id: ID!) {\n    revokeMySession(id: $id)\n  }\n": typeof types.RevokeMySessionDocument,
    "\n  mutation ChangeMyPassword($input: ChangeMyPasswordInput!) {\n    changeMyPassword(input: $input)\n  }\n": typeof types.ChangeMyPasswordDocument,
    "\n  fragment AnalysisProgressFields on AnalysisProgress {\n    activity\n    enabled\n    pending\n    analyzed\n    needsFfmpeg\n    failed\n    filesPerMinute\n    lastAnalyzedAt\n    error\n  }\n": typeof types.AnalysisProgressFieldsFragmentDoc,
    "\n  query AnalysisProgress {\n    analysisProgress {\n      ...AnalysisProgressFields\n    }\n  }\n": typeof types.AnalysisProgressDocument,
    "\n  mutation SetAnalysisEnabled($enabled: Boolean!) {\n    setAnalysisEnabled(enabled: $enabled) {\n      ...AnalysisProgressFields\n    }\n  }\n": typeof types.SetAnalysisEnabledDocument,
    "\n  subscription AnalysisProgressChanged {\n    analysisProgressChanged {\n      ...AnalysisProgressFields\n    }\n  }\n": typeof types.AnalysisProgressChangedDocument,
    "\n  fragment FfmpegStatusFields on FfmpegStatus {\n    available\n    path\n    version\n    source\n    configuredPath\n    configuredPathWorks\n    canDownload\n    outdated\n    recommendedVersion\n    downloaded\n    features {\n      kind\n      encoder\n    }\n    download {\n      state\n      bytesReceived\n      totalBytes\n      version\n      error\n    }\n  }\n": typeof types.FfmpegStatusFieldsFragmentDoc,
    "\n  fragment ServerConfigurationFields on ServerConfiguration {\n    panelMode\n    requireSecondFactor\n    defaultLanguage\n    ratingMode\n    shareAnonymousStatistics\n    ffmpegPath\n    onlineServices {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    privacy {\n      noTelemetry\n      externalServices\n    }\n  }\n": typeof types.ServerConfigurationFieldsFragmentDoc,
    "\n  query Privacy {\n    privacy {\n      noTelemetry\n      externalServices\n    }\n    anonymousStatistics\n  }\n": typeof types.PrivacyDocument,
    "\n  mutation SetPrivacy($input: SetPrivacyInput!) {\n    setPrivacy(input: $input) {\n      noTelemetry\n      externalServices\n    }\n  }\n": typeof types.SetPrivacyDocument,
    "\n  query SetupExtras {\n    users {\n      id\n      userName\n      displayName\n      role\n    }\n    p2pStatus {\n      enabled\n      customName\n      relay\n      relayUrl\n      bandwidthKbps\n      maxStreams\n    }\n    extensions {\n      id\n      builtIn\n      enabled\n    }\n  }\n": typeof types.SetupExtrasDocument,
    "\n  query ServerConfiguration {\n    serverConfiguration {\n      ...ServerConfigurationFields\n    }\n  }\n": typeof types.ServerConfigurationDocument,
    "\n  mutation ReconfigureServer($input: ReconfigureServerInput!) {\n    reconfigureServer(input: $input) {\n      ...ServerConfigurationFields\n    }\n  }\n": typeof types.ReconfigureServerDocument,
    "\n  mutation SetAnonymousStatistics($enabled: Boolean!) {\n    setAnonymousStatistics(enabled: $enabled)\n  }\n": typeof types.SetAnonymousStatisticsDocument,
    "\n  mutation ResetSettings {\n    resetSettings {\n      restartRequired\n    }\n  }\n": typeof types.ResetSettingsDocument,
    "\n  mutation ResetUserData {\n    resetUserData {\n      restartRequired\n    }\n  }\n": typeof types.ResetUserDataDocument,
    "\n  mutation FactoryReset($input: FactoryResetInput!) {\n    factoryReset(input: $input) {\n      restartRequired\n    }\n  }\n": typeof types.FactoryResetDocument,
    "\n  query Ffmpeg {\n    ffmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n": typeof types.FfmpegDocument,
    "\n  mutation SetFfmpegPath($path: String) {\n    setFfmpegPath(path: $path) {\n      ...FfmpegStatusFields\n    }\n  }\n": typeof types.SetFfmpegPathDocument,
    "\n  mutation RemoveDownloadedFfmpeg {\n    removeDownloadedFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n": typeof types.RemoveDownloadedFfmpegDocument,
    "\n  mutation InstallFfmpeg {\n    installFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n": typeof types.InstallFfmpegDocument,
    "\n  fragment DuplicateTrackFields on Track {\n    id\n    title\n    durationMs\n    trackNumber\n    discNumber\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n    files {\n      id\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      libraryId\n      path\n      size\n      cueTrack\n      shared\n    }\n  }\n": typeof types.DuplicateTrackFieldsFragmentDoc,
    "\n  query LibraryDuplicates($input: LibraryDuplicatesInput) {\n    libraryDuplicates(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        track {\n          ...DuplicateTrackFields\n        }\n        libraries {\n          id\n          name\n          visibleToAll\n          canDelete\n          losingUsers {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n": typeof types.LibraryDuplicatesDocument,
    "\n  mutation DeleteTrackCopies($id: ID!, $libraryId: ID) {\n    deleteTrack(id: $id, libraryId: $libraryId)\n  }\n": typeof types.DeleteTrackCopiesDocument,
    "\n  query DuplicateCandidates($status: DuplicateStatus, $skip: Int) {\n    duplicateCandidates(status: $status, first: 100, skip: $skip) {\n      id\n      similarity\n      status\n      detectedAt\n      shareableFileIds\n      shareBlocked\n      trackA {\n        ...DuplicateTrackFields\n      }\n      trackB {\n        ...DuplicateTrackFields\n      }\n    }\n  }\n": typeof types.DuplicateCandidatesDocument,
    "\n  mutation MergeDuplicate($id: ID!, $keepTrackId: ID!) {\n    mergeDuplicate(id: $id, keepTrackId: $keepTrackId) {\n      id\n    }\n  }\n": typeof types.MergeDuplicateDocument,
    "\n  mutation DismissDuplicate($id: ID!) {\n    dismissDuplicate(id: $id)\n  }\n": typeof types.DismissDuplicateDocument,
    "\n  mutation ShareDuplicateFile($id: ID!, $fileId: ID!) {\n    shareDuplicateFile(id: $id, fileId: $fileId)\n  }\n": typeof types.ShareDuplicateFileDocument,
    "\n  query TrackCopies($input: LibraryDuplicatesInput) {\n    trackCopies(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        deletableFileIds\n        track {\n          ...DuplicateTrackFields\n        }\n      }\n    }\n  }\n": typeof types.TrackCopiesDocument,
    "\n  mutation DeleteTrackFile($fileId: ID!) {\n    deleteTrackFile(fileId: $fileId)\n  }\n": typeof types.DeleteTrackFileDocument,
    "\n  mutation RescanDuplicates {\n    rescanDuplicates\n  }\n": typeof types.RescanDuplicatesDocument,
    "\n  fragment OnlineServicesFields on OnlineServicesStatus {\n    settings {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    hasAcoustIdKey\n    hasOwnAcoustIdKey\n    services {\n      service\n      enabled\n      ready\n      pending\n      found\n      notFound\n      failed\n      lastRequestAt\n      lastError\n    }\n  }\n": typeof types.OnlineServicesFieldsFragmentDoc,
    "\n  query OnlineServices {\n    onlineServices {\n      ...OnlineServicesFields\n    }\n  }\n": typeof types.OnlineServicesDocument,
    "\n  mutation SetOnlineServices($input: SetOnlineServicesInput!) {\n    setOnlineServices(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n": typeof types.SetOnlineServicesDocument,
    "\n  mutation SetAcoustIdKey($input: SetAcoustIdKeyInput!) {\n    setAcoustIdKey(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n": typeof types.SetAcoustIdKeyDocument,
    "\n  fragment OrganizeRunFields on OrganizeRun {\n    id\n    libraryId\n    kind\n    status\n    template\n    startedAt\n    finishedAt\n    undoneAt\n    total\n    moved\n    failed\n    errorCode\n  }\n": typeof types.OrganizeRunFieldsFragmentDoc,
    "\n  query OrganizePreview($libraryId: ID!, $template: String) {\n    organizePreview(libraryId: $libraryId, template: $template) {\n      template\n      filesToMove\n      filesInPlace\n      otherFilesToMove\n      unavailableSourceIds\n      moves {\n        sourceId\n        from\n        to\n      }\n    }\n  }\n": typeof types.OrganizePreviewDocument,
    "\n  query OrganizeRuns($libraryId: ID!) {\n    organizeRuns(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n": typeof types.OrganizeRunsDocument,
    "\n  mutation UpdateLibraryOrganization($libraryId: ID!, $input: UpdateLibraryOrganizationInput!) {\n    updateLibraryOrganization(libraryId: $libraryId, input: $input) {\n      id\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n": typeof types.UpdateLibraryOrganizationDocument,
    "\n  mutation OrganizeLibrary($libraryId: ID!) {\n    organizeLibrary(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n": typeof types.OrganizeLibraryDocument,
    "\n  mutation UndoOrganizeRun($id: ID!) {\n    undoOrganizeRun(id: $id) {\n      ...OrganizeRunFields\n    }\n  }\n": typeof types.UndoOrganizeRunDocument,
    "\n  fragment DropFolderFields on DropFolder {\n    id\n    path\n    libraryId\n    librarySourceId\n    enabled\n    duplicatePolicy\n    convertTo\n    convertBitRate\n    convertLossy\n    mode\n    kind\n    uploadToCloud\n    uploadAccount\n    createdAt\n    available\n  }\n": typeof types.DropFolderFieldsFragmentDoc,
    "\n  query DropFolders {\n    dropFolders {\n      ...DropFolderFields\n    }\n  }\n": typeof types.DropFoldersDocument,
    "\n  mutation CreateDropFolder($input: DropFolderInput!) {\n    createDropFolder(input: $input) {\n      ...DropFolderFields\n    }\n  }\n": typeof types.CreateDropFolderDocument,
    "\n  mutation UpdateDropFolder($id: ID!, $input: DropFolderInput!) {\n    updateDropFolder(id: $id, input: $input) {\n      ...DropFolderFields\n    }\n  }\n": typeof types.UpdateDropFolderDocument,
    "\n  mutation DeleteDropFolder($id: ID!) {\n    deleteDropFolder(id: $id)\n  }\n": typeof types.DeleteDropFolderDocument,
    "\n  fragment ImportItemFields on ImportItem {\n    id\n    dropFolderId\n    path\n    size\n    status\n    reason\n    destinationPath\n    trackId\n    createdAt\n    updatedAt\n    suggestionState\n    suggestions {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      score\n      recordingMbid\n      releaseMbid\n    }\n    details {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      genre\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      durationMs\n    }\n  }\n": typeof types.ImportItemFieldsFragmentDoc,
    "\n  query ImportQueue($status: ImportStatus) {\n    importSummary {\n      pending\n      needsReview\n      duplicate\n      failed\n      ignored\n      imported\n    }\n    importItems(status: $status, first: 200) {\n      ...ImportItemFields\n    }\n  }\n": typeof types.ImportQueueDocument,
    "\n  mutation AcceptImportItem($id: ID!, $tags: ImportTagsInput) {\n    acceptImportItem(id: $id, tags: $tags) {\n      ...ImportItemFields\n    }\n  }\n": typeof types.AcceptImportItemDocument,
    "\n  mutation RetryImportItem($id: ID!) {\n    retryImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n": typeof types.RetryImportItemDocument,
    "\n  mutation IgnoreImportItem($id: ID!) {\n    ignoreImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n": typeof types.IgnoreImportItemDocument,
    "\n  mutation DiscardImportItem($id: ID!) {\n    discardImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n": typeof types.DiscardImportItemDocument,
    "\n  query RatingMode {\n    serverInfo {\n      ratingMode\n    }\n  }\n": typeof types.RatingModeDocument,
    "\n  mutation SetPanelMode($mode: PanelMode!) {\n    setPanelMode(mode: $mode)\n  }\n": typeof types.SetPanelModeDocument,
    "\n  mutation SetRatingMode($mode: RatingMode!) {\n    setRatingMode(mode: $mode)\n  }\n": typeof types.SetRatingModeDocument,
    "\n  fragment StatsTrackFields on Track {\n    id\n    title\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n  }\n": typeof types.StatsTrackFieldsFragmentDoc,
    "\n  fragment ListeningStatsFields on ListeningStats {\n    period\n    from\n    plays\n    listenedMs\n    distinctTracks\n    skips\n    listeners\n    activeDays\n    playsByHour\n    playsByWeekday\n    topGenres {\n      genre\n      plays\n    }\n    bucket\n    timeline {\n      start\n      plays\n      listenedMs\n    }\n    topTracks {\n      plays\n      track {\n        ...StatsTrackFields\n      }\n    }\n    topArtists {\n      plays\n      artist {\n        id\n        name\n      }\n    }\n    topAlbums {\n      plays\n      album {\n        id\n        title\n        artworkId\n        artist {\n          id\n          name\n        }\n      }\n    }\n  }\n": typeof types.ListeningStatsFieldsFragmentDoc,
    "\n  query ServerStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    serverStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      addedTracks\n      remotePlays\n      remoteListenedMs\n      library {\n        artists\n        albums\n        tracks\n        files\n        durationMs\n        sizeBytes\n        formats {\n          format\n          files\n          sizeBytes\n        }\n      }\n      listening {\n        ...ListeningStatsFields\n      }\n      users {\n        userId\n        userName\n        displayName\n        plays\n        listenedMs\n        lastPlayedAt\n        remote\n        server\n      }\n    }\n  }\n": typeof types.ServerStatsDocument,
    "\n  query MyListeningStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    listeningStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      ...ListeningStatsFields\n    }\n    libraries {\n      id\n      name\n    }\n  }\n": typeof types.MyListeningStatsDocument,
    "\n  query PlayHistory($after: String, $first: Int, $search: String) {\n    playHistory(after: $after, first: $first, search: $search) {\n      totalCount\n      nextCursor\n      items {\n        id\n        playedAt\n        playedMs\n        client\n        track {\n          id\n          title\n          artworkId\n          starred\n          canDelete\n          album {\n            id\n            title\n          }\n          artists {\n            artistId\n            name\n            role\n          }\n        }\n      }\n    }\n  }\n": typeof types.PlayHistoryDocument,
    "\n  mutation DeletePlays($input: DeletePlaysInput!) {\n    deletePlays(input: $input) {\n      deleted\n    }\n  }\n": typeof types.DeletePlaysDocument,
    "\n  mutation ClearPlayHistory {\n    clearPlayHistory {\n      deleted\n    }\n  }\n": typeof types.ClearPlayHistoryDocument,
    "\n  mutation SetTrackStarred($trackId: ID!, $starred: Boolean!) {\n    starTrack(trackId: $trackId, starred: $starred) {\n      id\n      starred\n    }\n  }\n": typeof types.SetTrackStarredDocument,
    "\n  mutation AddStarTracks($input: StarTracksInput!) {\n    addStarTracks(input: $input) {\n      changed\n    }\n  }\n": typeof types.AddStarTracksDocument,
    "\n  query LibrarySummaries {\n    librarySummaries {\n      libraryId\n      tracks\n      albums\n      files\n      sizeBytes\n      durationMs\n      plays\n      listeners\n      lastPlayedAt\n    }\n  }\n": typeof types.LibrarySummariesDocument,
    "\n  fragment AppPasswordFields on AppPassword {\n    id\n    name\n    createdAt\n    lastUsedAt\n  }\n": typeof types.AppPasswordFieldsFragmentDoc,
    "\n  fragment SecondFactorFields on MySecondFactor {\n    enabled\n    totpEnabled\n    totpEnabledAt\n    recoveryCodesLeft\n    required\n    passkeys {\n      id\n      name\n      rpId\n      createdAt\n      lastUsedAt\n    }\n  }\n": typeof types.SecondFactorFieldsFragmentDoc,
    "\n  query MySecondFactor {\n    mySecondFactor {\n      ...SecondFactorFields\n    }\n  }\n": typeof types.MySecondFactorDocument,
    "\n  mutation StartTotpSetup {\n    startTotpSetup {\n      secret\n      uri\n    }\n  }\n": typeof types.StartTotpSetupDocument,
    "\n  mutation ConfirmTotpSetup($code: String!) {\n    confirmTotpSetup(code: $code) {\n      codes\n    }\n  }\n": typeof types.ConfirmTotpSetupDocument,
    "\n  mutation DisableTotp {\n    disableTotp\n  }\n": typeof types.DisableTotpDocument,
    "\n  mutation PasskeyRegistrationOptions {\n    passkeyRegistrationOptions {\n      options\n    }\n  }\n": typeof types.PasskeyRegistrationOptionsDocument,
    "\n  mutation RegisterPasskey($name: String, $attestation: String!) {\n    registerPasskey(name: $name, attestation: $attestation) {\n      recoveryCodes\n    }\n  }\n": typeof types.RegisterPasskeyDocument,
    "\n  mutation RenamePasskey($id: ID!, $name: String!) {\n    renamePasskey(id: $id, name: $name) {\n      id\n    }\n  }\n": typeof types.RenamePasskeyDocument,
    "\n  mutation RemovePasskey($id: ID!) {\n    removePasskey(id: $id)\n  }\n": typeof types.RemovePasskeyDocument,
    "\n  mutation RegenerateRecoveryCodes {\n    regenerateRecoveryCodes {\n      codes\n    }\n  }\n": typeof types.RegenerateRecoveryCodesDocument,
    "\n  mutation ResetUserSecondFactor($userId: ID!) {\n    resetUserSecondFactor(userId: $userId)\n  }\n": typeof types.ResetUserSecondFactorDocument,
    "\n  query SecondFactorPolicy {\n    secondFactorPolicy {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n": typeof types.SecondFactorPolicyDocument,
    "\n  mutation SetSecondFactorPolicy($required: Boolean!) {\n    setSecondFactorPolicy(required: $required) {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n": typeof types.SetSecondFactorPolicyDocument,
    "\n  query AppPasswords {\n    appPasswords {\n      ...AppPasswordFields\n    }\n  }\n": typeof types.AppPasswordsDocument,
    "\n  mutation CreateAppPassword($name: String!) {\n    createAppPassword(name: $name) {\n      secret\n      appPassword {\n        ...AppPasswordFields\n      }\n    }\n  }\n": typeof types.CreateAppPasswordDocument,
    "\n  mutation DeleteAppPassword($id: ID!) {\n    deleteAppPassword(id: $id)\n  }\n": typeof types.DeleteAppPasswordDocument,
    "\n  fragment FrontendFields on Frontend {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    isDefault\n    path\n    installedAt\n    openSource\n    blocked\n    packs {\n      id\n      name\n      description\n      url\n      state\n      files\n      totalFiles\n      bytes\n      totalBytes\n      error\n    }\n  }\n": typeof types.FrontendFieldsFragmentDoc,
    "\n  query Frontends {\n    frontends {\n      ...FrontendFields\n    }\n  }\n": typeof types.FrontendsDocument,
    "\n  mutation InstallFrontendFromUrl($url: String!) {\n    installFrontendFromUrl(url: $url) {\n      ...FrontendFields\n    }\n  }\n": typeof types.InstallFrontendFromUrlDocument,
    "\n  mutation SetDefaultFrontend($id: String!) {\n    setDefaultFrontend(id: $id) {\n      ...FrontendFields\n    }\n  }\n": typeof types.SetDefaultFrontendDocument,
    "\n  mutation StoreFrontendPack($id: String!, $packId: String!) {\n    storeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n": typeof types.StoreFrontendPackDocument,
    "\n  mutation RemoveFrontendPack($id: String!, $packId: String!) {\n    removeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n": typeof types.RemoveFrontendPackDocument,
    "\n  mutation UninstallFrontend($id: String!) {\n    uninstallFrontend(id: $id)\n  }\n": typeof types.UninstallFrontendDocument,
    "\n  fragment ExtensionFields on Extension {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    enabled\n    status\n    errorCode\n    restartRequired\n    routes\n    basePath\n    adminUrl\n    iconUrl\n    managed\n    openSource\n    blocked\n    usesCore\n  }\n": typeof types.ExtensionFieldsFragmentDoc,
    "\n  query Extensions {\n    extensions {\n      ...ExtensionFields\n    }\n  }\n": typeof types.ExtensionsDocument,
    "\n  mutation InstallExtensionFromUrl($url: String!) {\n    installExtensionFromUrl(url: $url) {\n      ...ExtensionFields\n    }\n  }\n": typeof types.InstallExtensionFromUrlDocument,
    "\n  fragment TranscodingFields on TranscodingStatus {\n    cacheBytes\n    cacheFiles\n    working\n    ffmpegAvailable\n    formats\n    settings {\n      cacheEnabled\n      cacheMaxBytes\n      cacheMaxAgeDays\n      pregenerateLibraries\n      pregenerateOnlyLossless\n      pregenerate {\n        format\n        bitRate\n      }\n    }\n    pregenerated {\n      format\n      bitRate\n      done\n      total\n      bytes\n      estimatedBytes\n    }\n  }\n": typeof types.TranscodingFieldsFragmentDoc,
    "\n  query Transcoding {\n    transcoding {\n      ...TranscodingFields\n    }\n  }\n": typeof types.TranscodingDocument,
    "\n  mutation SetTranscodingSettings($input: SetTranscodingSettingsInput!) {\n    setTranscodingSettings(input: $input) {\n      ...TranscodingFields\n    }\n  }\n": typeof types.SetTranscodingSettingsDocument,
    "\n  mutation ClearTranscodeCache {\n    clearTranscodeCache {\n      ...TranscodingFields\n    }\n  }\n": typeof types.ClearTranscodeCacheDocument,
    "\n  fragment ServerUpdateFields on ServerUpdate {\n    enabled\n    currentVersion\n    installKind\n    updateAvailable\n    checkedAt\n    errorCode\n    latest {\n      version\n      name\n      notes\n      url\n      publishedAt\n      prerelease\n    }\n    changes {\n      area\n      text\n      url\n    }\n    moreChanges\n    versionsBehind\n    install {\n      downloads {\n        name\n        url\n        size\n      }\n      commands {\n        kind\n        script\n      }\n      guideUrl\n      updatesItself\n      dataInContainer\n      mounts\n      librariesOutsideMounts\n      selfUpdate\n    }\n  }\n": typeof types.ServerUpdateFieldsFragmentDoc,
    "\n  query ServerUpdateInstall {\n    serverUpdateInstall {\n      state\n      version\n      errorCode\n    }\n  }\n": typeof types.ServerUpdateInstallDocument,
    "\n  mutation InstallServerUpdate {\n    installServerUpdate {\n      state\n      version\n      errorCode\n    }\n  }\n": typeof types.InstallServerUpdateDocument,
    "\n  query ServerUpdate {\n    serverUpdate {\n      ...ServerUpdateFields\n    }\n  }\n": typeof types.ServerUpdateDocument,
    "\n  mutation CheckServerUpdate {\n    checkServerUpdate {\n      ...ServerUpdateFields\n    }\n  }\n": typeof types.CheckServerUpdateDocument,
    "\n  mutation SetServerUpdateSettings($input: SetServerUpdateSettingsInput!) {\n    setServerUpdateSettings(input: $input) {\n      ...ServerUpdateFields\n    }\n  }\n": typeof types.SetServerUpdateSettingsDocument,
    "\n  fragment SharingFields on SharingStatus {\n    publicLinks\n    jamGuests\n    guestAddLimit\n    maxGuests\n    canShareLinks\n    publicUrl\n    publicUrlSetByEnvironment\n    jamDeletePlaylist\n    invitationSignup\n    canInvite\n  }\n": typeof types.SharingFieldsFragmentDoc,
    "\n  query Sharing {\n    sharing {\n      ...SharingFields\n    }\n  }\n": typeof types.SharingDocument,
    "\n  mutation SetSharingSettings($input: SharingSettingsInput!) {\n    setSharingSettings(input: $input) {\n      ...SharingFields\n    }\n  }\n": typeof types.SetSharingSettingsDocument,
    "\n  query ExtensionMarketplace($language: String, $refresh: Boolean) {\n    extensionMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      extensions {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        pricing\n        pricingUrl\n      }\n    }\n  }\n": typeof types.ExtensionMarketplaceDocument,
    "\n  query PlayerMarketplace($language: String, $refresh: Boolean) {\n    playerMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      players {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        isDefault\n        pricing\n        pricingUrl\n      }\n    }\n  }\n": typeof types.PlayerMarketplaceDocument,
    "\n  mutation InstallMarketplacePlayer($input: InstallMarketplacePlayerInput!) {\n    installMarketplacePlayer(input: $input) {\n      id\n      name\n      version\n      isDefault\n    }\n  }\n": typeof types.InstallMarketplacePlayerDocument,
    "\n  mutation InstallMarketplaceExtension($input: InstallMarketplaceExtensionInput!) {\n    installMarketplaceExtension(input: $input) {\n      ...ExtensionFields\n    }\n  }\n": typeof types.InstallMarketplaceExtensionDocument,
    "\n  mutation SetExtensionEnabled($id: String!, $enabled: Boolean!) {\n    setExtensionEnabled(id: $id, enabled: $enabled) {\n      ...ExtensionFields\n    }\n  }\n": typeof types.SetExtensionEnabledDocument,
    "\n  mutation RestartServer {\n    restartServer {\n      restartRequired\n    }\n  }\n": typeof types.RestartServerDocument,
    "\n  mutation UninstallExtension($id: String!) {\n    uninstallExtension(id: $id)\n  }\n": typeof types.UninstallExtensionDocument,
    "\n  fragment MstreamImportJobFields on MstreamImportJob {\n    id\n    kind\n    source\n    status\n    createdAt\n    finishedAt\n    librariesCreated\n    usersCreated\n    playlists\n    ratings\n    plays\n    unmatched\n    errorCode\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    canRetry\n  }\n": typeof types.MstreamImportJobFieldsFragmentDoc,
    "\n  fragment MstreamAnalysisFields on MstreamAnalysis {\n    version\n    libraries {\n      vpath\n      root\n      rootExists\n      sourceId\n      files\n    }\n    users {\n      userName\n      isAdmin\n      vpaths\n      exists\n      canSignIn\n    }\n    playlists\n    ratedTracks\n    playedTracks\n  }\n": typeof types.MstreamAnalysisFieldsFragmentDoc,
    "\n  query MstreamImports {\n    mstreamImports {\n      ...MstreamImportJobFields\n    }\n  }\n": typeof types.MstreamImportsDocument,
    "\n  fragment DlnaImportJobFields on DlnaImportJob {\n    id\n    serverName\n    folders\n    libraryId\n    libraryName\n    status\n    found\n    copied\n    duplicates\n    failed\n    copiedBytes\n    createdAt\n    finishedAt\n    errorCode\n    failures {\n      title\n      artist\n      album\n      reason\n    }\n  }\n": typeof types.DlnaImportJobFieldsFragmentDoc,
    "\n  query DlnaImports {\n    dlnaImports {\n      ...DlnaImportJobFields\n    }\n  }\n": typeof types.DlnaImportsDocument,
    "\n  query DlnaMediaServers {\n    dlnaMediaServers {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n": typeof types.DlnaMediaServersDocument,
    "\n  query DlnaMediaServer($location: String!) {\n    dlnaMediaServer(location: $location) {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n": typeof types.DlnaMediaServerDocument,
    "\n  query BrowseDlnaMediaServer($location: String!, $folderId: String) {\n    browseDlnaMediaServer(location: $location, folderId: $folderId) {\n      id\n      tracks\n      truncated\n      folders {\n        id\n        title\n        childCount\n      }\n    }\n  }\n": typeof types.BrowseDlnaMediaServerDocument,
    "\n  mutation StartDlnaImport($input: StartDlnaImportInput!) {\n    startDlnaImport(input: $input) {\n      ...DlnaImportJobFields\n    }\n  }\n": typeof types.StartDlnaImportDocument,
    "\n  mutation DeleteDlnaImport($id: ID!) {\n    deleteDlnaImport(id: $id)\n  }\n": typeof types.DeleteDlnaImportDocument,
    "\n  mutation DeleteMstreamImport($id: ID!) {\n    deleteMstreamImport(id: $id)\n  }\n": typeof types.DeleteMstreamImportDocument,
    "\n  mutation ClearImportHistory {\n    clearImportHistory\n  }\n": typeof types.ClearImportHistoryDocument,
    "\n  mutation CancelDlnaImport($id: ID!) {\n    cancelDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n": typeof types.CancelDlnaImportDocument,
    "\n  mutation RetryDlnaImport($id: ID!) {\n    retryDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n": typeof types.RetryDlnaImportDocument,
    "\n  mutation AnalyzeMstreamFolder($folder: String!) {\n    analyzeMstreamFolder(folder: $folder) {\n      ...MstreamAnalysisFields\n    }\n  }\n": typeof types.AnalyzeMstreamFolderDocument,
    "\n  mutation AnalyzeMstreamServer($input: MstreamServerInput!) {\n    analyzeMstreamServer(input: $input) {\n      ...MstreamAnalysisFields\n    }\n  }\n": typeof types.AnalyzeMstreamServerDocument,
    "\n  mutation RetryMstreamImport($id: ID!) {\n    retryMstreamImport(id: $id) {\n      ...MstreamImportJobFields\n    }\n  }\n": typeof types.RetryMstreamImportDocument,
    "\n  mutation ImportMstream($input: ImportMstreamInput!) {\n    importMstream(input: $input) {\n      ...MstreamImportJobFields\n    }\n  }\n": typeof types.ImportMstreamDocument,
    "\n  fragment DlnaStatusFields on DlnaStatus {\n    enabled\n    name\n    friendlyName\n    libraryIds\n    sections\n    ratingsUserId\n    addresses\n    convertsFormats\n    recordPlays\n    starTracksUserIds\n  }\n": typeof types.DlnaStatusFieldsFragmentDoc,
    "\n  query MyDlnaStarTracks {\n    myDlnaStarTracks {\n      available\n      shown\n      name\n    }\n  }\n": typeof types.MyDlnaStarTracksDocument,
    "\n  mutation SetMyDlnaStarTracks($shown: Boolean!) {\n    setMyDlnaStarTracks(shown: $shown) {\n      available\n      shown\n      name\n    }\n  }\n": typeof types.SetMyDlnaStarTracksDocument,
    "\n  fragment MstreamStatusFields on MstreamStatus {\n    enabled\n    starThreshold\n    passwordSignIn\n    features\n    quickConnect\n    p2pEnabled\n    pairingCode\n  }\n": typeof types.MstreamStatusFieldsFragmentDoc,
    "\n  query Mstream {\n    mstream {\n      ...MstreamStatusFields\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n": typeof types.MstreamDocument,
    "\n  mutation SetMstreamSettings($input: MstreamSettingsInput!) {\n    setMstreamSettings(input: $input) {\n      ...MstreamStatusFields\n    }\n  }\n": typeof types.SetMstreamSettingsDocument,
    "\n  mutation RotateMstreamQuickConnect {\n    rotateMstreamQuickConnect {\n      ...MstreamStatusFields\n    }\n  }\n": typeof types.RotateMstreamQuickConnectDocument,
    "\n  query Dlna {\n    dlna {\n      ...DlnaStatusFields\n    }\n    libraries {\n      id\n      name\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n": typeof types.DlnaDocument,
    "\n  mutation SetDlnaSettings($input: DlnaSettingsInput!) {\n    setDlnaSettings(input: $input) {\n      ...DlnaStatusFields\n    }\n  }\n": typeof types.SetDlnaSettingsDocument,
    "\n  mutation SetDlnaRecordPlays($record: Boolean!) {\n    setDlnaRecordPlays(record: $record) {\n      ...DlnaStatusFields\n    }\n  }\n": typeof types.SetDlnaRecordPlaysDocument,
    "\n  fragment DlnaRendererFields on DlnaRenderer {\n    id\n    name\n    manufacturer\n    model\n    address\n    manual\n  }\n": typeof types.DlnaRendererFieldsFragmentDoc,
    "\n  query DlnaRenderers {\n    dlnaRenderers {\n      ...DlnaRendererFields\n    }\n  }\n": typeof types.DlnaRenderersDocument,
    "\n  fragment DlnaRendererStateFields on DlnaRendererState {\n    renderer {\n      ...DlnaRendererFields\n    }\n    state\n    positionMs\n    durationMs\n    volume\n    queue\n    queueIndex\n    startedByYou\n    track {\n      id\n      title\n      artworkId\n      album {\n        title\n      }\n      artists {\n        name\n        role\n      }\n    }\n  }\n": typeof types.DlnaRendererStateFieldsFragmentDoc,
    "\n  query DlnaRenderer($id: String!) {\n    dlnaRenderer(id: $id) {\n      ...DlnaRendererStateFields\n    }\n  }\n": typeof types.DlnaRendererDocument,
    "\n  mutation AddDlnaRenderer($url: String!) {\n    addDlnaRenderer(url: $url) {\n      ...DlnaRendererFields\n    }\n  }\n": typeof types.AddDlnaRendererDocument,
    "\n  mutation PlayOnDlnaRenderer($input: PlayOnDlnaRendererInput!) {\n    playOnDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n": typeof types.PlayOnDlnaRendererDocument,
    "\n  mutation ControlDlnaRenderer($input: ControlDlnaRendererInput!) {\n    controlDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n": typeof types.ControlDlnaRendererDocument,
    "\n  mutation SetDlnaRendererVolume($rendererId: String!, $volume: Int!) {\n    setDlnaRendererVolume(rendererId: $rendererId, volume: $volume) {\n      ...DlnaRendererStateFields\n    }\n  }\n": typeof types.SetDlnaRendererVolumeDocument,
    "\n  query DlnaAlbumSearch($search: String!) {\n    albums(search: $search, first: 8) {\n      items {\n        id\n        title\n        artist {\n          name\n        }\n      }\n    }\n  }\n": typeof types.DlnaAlbumSearchDocument,
    "\n  query DlnaAlbumTracks($albumId: ID!) {\n    tracks(albumId: $albumId) {\n      items {\n        id\n      }\n    }\n  }\n": typeof types.DlnaAlbumTracksDocument,
    "\n  fragment P2PStatusFields on P2PStatus {\n    enabled\n    available\n    running\n    errorCode\n    nodeId\n    name\n    customName\n    relay\n    relayUrl\n    homeRelay\n    relayConnected\n    bandwidthKbps\n    maxStreams\n    connectedPeers\n    activeStreams\n    currentBytesPerSecond\n    peakBytesPerSecond\n  }\n": typeof types.P2PStatusFieldsFragmentDoc,
    "\n  fragment NetworkPeerFields on NetworkPeer {\n    id\n    kind\n    source\n    name\n    nodeId\n    userId\n    userName\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    libraryIds\n    createdAt\n    expiresAt\n    revokedAt\n    lastSeenAt\n    online\n    activeStreams\n    bytesSent\n    bytesReceived\n    currentBytesPerSecond\n    averageBytesPerSecond\n    peakBytesPerSecond\n    streams\n  }\n": typeof types.NetworkPeerFieldsFragmentDoc,
    "\n  fragment ReceivedShareFields on ReceivedShare {\n    id\n    name\n    nodeId\n    libraryId\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    active\n    online\n    createdAt\n    lastContactAt\n    copy {\n      status\n      total\n      copied\n      skipped\n      errorCode\n    }\n    sharePlays\n  }\n": typeof types.ReceivedShareFieldsFragmentDoc,
    "\n  query P2PActivityLog($input: P2PActivityQuery!) {\n    p2pActivityLog(input: $input) {\n      totalCount\n      offset\n      items {\n        id\n        at\n        kind\n        peerId\n        peerName\n        detail\n      }\n    }\n  }\n": typeof types.P2PActivityLogDocument,
    "\n  mutation RenameReceivedShare($input: RenameReceivedShareInput!) {\n    renameReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n": typeof types.RenameReceivedShareDocument,
    "\n  fragment StreamingDefaultsFields on StreamingDefaults {\n    desktop {\n      format\n      maxBitRate\n    }\n    web {\n      format\n      maxBitRate\n    }\n    mobile {\n      format\n      maxBitRate\n    }\n  }\n": typeof types.StreamingDefaultsFieldsFragmentDoc,
    "\n  query StreamingDefaults {\n    streamingDefaults {\n      ...StreamingDefaultsFields\n    }\n    serverInfo {\n      transcodingFormats\n    }\n  }\n": typeof types.StreamingDefaultsDocument,
    "\n  mutation SetStreamingDefaults($input: SetStreamingDefaultsInput!) {\n    setStreamingDefaults(input: $input) {\n      ...StreamingDefaultsFields\n    }\n  }\n": typeof types.SetStreamingDefaultsDocument,
    "\n  fragment RemoteLibrarySettingsFields on RemoteLibrarySettings {\n    cacheEnabled\n    cacheMaxBytes\n    cacheMaxAgeDays\n    transcoding\n    cacheBytes\n    cacheFiles\n  }\n": typeof types.RemoteLibrarySettingsFieldsFragmentDoc,
    "\n  query RemoteLibrarySettings {\n    remoteLibrarySettings {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n": typeof types.RemoteLibrarySettingsDocument,
    "\n  mutation SetRemoteLibrarySettings($input: SetRemoteLibrarySettingsInput!) {\n    setRemoteLibrarySettings(input: $input) {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n": typeof types.SetRemoteLibrarySettingsDocument,
    "\n  mutation ClearRemoteLibraryCache {\n    clearRemoteLibraryCache {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n": typeof types.ClearRemoteLibraryCacheDocument,
    "\n  mutation SetReceivedSharePlays($input: SetReceivedSharePlaysInput!) {\n    setReceivedSharePlays(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n": typeof types.SetReceivedSharePlaysDocument,
    "\n  query Network {\n    p2pStatus {\n      ...P2PStatusFields\n    }\n    networkPeers {\n      ...NetworkPeerFields\n    }\n    receivedShares {\n      ...ReceivedShareFields\n    }\n    libraries {\n      id\n      name\n      sources {\n        id\n        kind\n        location\n      }\n    }\n  }\n": typeof types.NetworkDocument,
    "\n  fragment WishFields on Wish {\n    id\n    title\n    artist\n    album\n    note\n    status\n    createdAt\n    obtainedAt\n    matchedBy\n    foundWhenAdded\n    seen\n    durationMs\n    musicBrainzRecordingId\n    sourceUrl\n    sourceService\n    artworkId\n    owner {\n      id\n      userName\n      displayName\n    }\n    targetLibraryId\n    wantsVideo\n    videoObtainedAt\n    videoSeen\n    track {\n      id\n      title\n      durationMs\n      libraryIds\n      artists {\n        name\n      }\n      album {\n        id\n        title\n      }\n      files {\n        format\n        bitRate\n        sampleRate\n        bitDepth\n      }\n    }\n  }\n": typeof types.WishFieldsFragmentDoc,
    "\n  query UploadTargets {\n    libraries {\n      id\n      name\n      canUpload\n      personal\n    }\n    uploadSettings {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n": typeof types.UploadTargetsDocument,
    "\n  mutation SetUploadSettings($input: SetUploadSettingsInput!) {\n    setUploadSettings(input: $input) {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n": typeof types.SetUploadSettingsDocument,
    "\n  query WishList($scope: WishListScope) {\n    wishList(scope: $scope) {\n      wanted\n      unseen\n      items {\n        ...WishFields\n      }\n    }\n  }\n": typeof types.WishListDocument,
    "\n  mutation AddWish($input: WishInput!) {\n    addWish(input: $input) {\n      ...WishFields\n    }\n  }\n": typeof types.AddWishDocument,
    "\n  mutation ResolveWishLink($input: ResolveWishLinkInput!) {\n    resolveWishLink(input: $input) {\n      service\n      url\n      title\n      artist\n      album\n      durationMs\n      musicBrainzRecordingId\n      artworkId\n    }\n  }\n": typeof types.ResolveWishLinkDocument,
    "\n  mutation RemoveWish($id: ID!) {\n    removeWish(id: $id)\n  }\n": typeof types.RemoveWishDocument,
    "\n  mutation MarkWishesSeen {\n    markWishesSeen\n  }\n": typeof types.MarkWishesSeenDocument,
    "\n  subscription WishObtained {\n    wishObtained {\n      wishId\n      title\n      artist\n      trackId\n    }\n  }\n": typeof types.WishObtainedDocument,
    "\n  query MyDevices {\n    networkPeers(kind: DEVICE) {\n      ...NetworkPeerFields\n    }\n  }\n": typeof types.MyDevicesDocument,
    "\n  mutation SetP2PSettings($input: P2PSettingsInput!) {\n    setP2pSettings(input: $input) {\n      ...P2PStatusFields\n    }\n  }\n": typeof types.SetP2PSettingsDocument,
    "\n  mutation CreateDeviceInvitation($input: CreateDeviceInvitationInput!) {\n    createDeviceInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n": typeof types.CreateDeviceInvitationDocument,
    "\n  mutation CreateShareInvitation($input: CreateShareInvitationInput!) {\n    createShareInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n": typeof types.CreateShareInvitationDocument,
    "\n  mutation UpdateNetworkPeer($input: UpdateNetworkPeerInput!) {\n    updateNetworkPeer(input: $input) {\n      ...NetworkPeerFields\n    }\n  }\n": typeof types.UpdateNetworkPeerDocument,
    "\n  mutation RevokeNetworkPeer($id: ID!) {\n    revokeNetworkPeer(id: $id) {\n      ...NetworkPeerFields\n    }\n  }\n": typeof types.RevokeNetworkPeerDocument,
    "\n  mutation AcceptShare($link: String!) {\n    acceptShare(link: $link) {\n      ...ReceivedShareFields\n    }\n  }\n": typeof types.AcceptShareDocument,
    "\n  mutation CopyReceivedShare($input: CopyReceivedShareInput!) {\n    copyReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n": typeof types.CopyReceivedShareDocument,
    "\n  fragment DatabaseStatusFields on DatabaseStatus {\n    provider\n    lockedByEnvironment\n    location\n    sizeBytes\n    migration {\n      phase\n      tables {\n        name\n        rows\n        copied\n      }\n      rows\n      copied\n      errorCode\n      startedAt\n      finishedAt\n    }\n    previousSqlite {\n      path\n      sizeBytes\n      exists\n      migratedAt\n    }\n  }\n": typeof types.DatabaseStatusFieldsFragmentDoc,
    "\n  query Database {\n    database {\n      ...DatabaseStatusFields\n    }\n  }\n": typeof types.DatabaseDocument,
    "\n  mutation TestPostgresConnection($connectionString: String!) {\n    testPostgresConnection(connectionString: $connectionString) {\n      success\n      error\n    }\n  }\n": typeof types.TestPostgresConnectionDocument,
    "\n  mutation MigrateToPostgres($connectionString: String!) {\n    migrateToPostgres(connectionString: $connectionString) {\n      ...DatabaseStatusFields\n    }\n  }\n": typeof types.MigrateToPostgresDocument,
    "\n  fragment UltimateCloudStatusFields on UltimateCloudStatus {\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      usedBytes\n      limitBytes\n      readOnly\n      renewsAt\n      checkedAt\n    }\n    tier\n    capabilities\n    errorCode\n    libraries {\n      libraryId\n      name\n      collection\n    }\n    plus {\n      installed\n      available\n      extensionId\n    }\n    enabled\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n": typeof types.UltimateCloudStatusFieldsFragmentDoc,
    "\n  mutation SetUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setUltimateCloudServices(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n": typeof types.SetUltimateCloudServicesDocument,
    "\n  query UltimateCloudAccounts {\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n      }\n    }\n  }\n": typeof types.UltimateCloudAccountsDocument,
    "\n  fragment MyUltimateCloudStatusFields on MyUltimateCloudStatus {\n    enabled\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      readOnly\n      checkedAt\n    }\n    tier\n    errorCode\n    libraryId\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n": typeof types.MyUltimateCloudStatusFieldsFragmentDoc,
    "\n  query MyUltimateCloud {\n    myUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": typeof types.MyUltimateCloudDocument,
    "\n  mutation StartMyUltimateCloudLink($input: StartMyUltimateCloudLinkInput!) {\n    startMyUltimateCloudLink(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": typeof types.StartMyUltimateCloudLinkDocument,
    "\n  mutation CancelMyUltimateCloudLink {\n    cancelMyUltimateCloudLink {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": typeof types.CancelMyUltimateCloudLinkDocument,
    "\n  mutation UnlinkMyUltimateCloud {\n    unlinkMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": typeof types.UnlinkMyUltimateCloudDocument,
    "\n  mutation RefreshMyUltimateCloud {\n    refreshMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": typeof types.RefreshMyUltimateCloudDocument,
    "\n  mutation SetMyUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setMyUltimateCloudServices(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": typeof types.SetMyUltimateCloudServicesDocument,
    "\n  query MyUltimateCloudMetrics {\n    myUltimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n    }\n  }\n": typeof types.MyUltimateCloudMetricsDocument,
    "\n  query UltimateCloudMetrics {\n    ultimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongThisMonth {\n        title\n        artist\n        playCount\n      }\n      topSongThisYear {\n        title\n        artist\n        playCount\n      }\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistThisMonth {\n        artist\n        playCount\n      }\n      topArtistThisYear {\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n      topAlbumThisMonth {\n        title\n        artist\n        playCount\n      }\n      topAlbumThisYear {\n        title\n        artist\n        playCount\n      }\n      topAlbumAllTime {\n        title\n        artist\n        playCount\n      }\n      topGenreThisMonth {\n        genre\n        playCount\n      }\n      topGenreThisYear {\n        genre\n        playCount\n      }\n      topGenreAllTime {\n        genre\n        playCount\n      }\n      topDecade {\n        decadeStart\n        decadeEnd\n        playCount\n      }\n    }\n  }\n": typeof types.UltimateCloudMetricsDocument,
    "\n  query UltimateCloud {\n    ultimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n": typeof types.UltimateCloudDocument,
    "\n  mutation StartUltimateCloudLink {\n    startUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n": typeof types.StartUltimateCloudLinkDocument,
    "\n  mutation CancelUltimateCloudLink {\n    cancelUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n": typeof types.CancelUltimateCloudLinkDocument,
    "\n  mutation UnlinkUltimateCloud {\n    unlinkUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n": typeof types.UnlinkUltimateCloudDocument,
    "\n  mutation AddUltimateCloudLibrary($input: AddUltimateCloudLibraryInput!) {\n    addUltimateCloudLibrary(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n": typeof types.AddUltimateCloudLibraryDocument,
    "\n  fragment CloudSyncStateFields on LibraryCloudSyncState {\n    libraryId\n    mode\n    accountUserId\n    downloadSourceId\n    lastRunAt\n    requested\n    running {\n      phase\n      done\n      total\n    }\n    matched\n    uploaded\n    downloaded\n    localOnly\n    failed\n    errorCode\n    failures {\n      title\n      path\n      reason\n    }\n    includeVideos\n  }\n": typeof types.CloudSyncStateFieldsFragmentDoc,
    "\n  query CloudSyncs {\n    cloudSyncs {\n      ...CloudSyncStateFields\n    }\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    serverInfo {\n      capabilities\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n        videos\n      }\n    }\n  }\n": typeof types.CloudSyncsDocument,
    "\n  mutation SetLibraryCloudSync($libraryId: ID!, $input: SetLibraryCloudSyncInput!) {\n    setLibraryCloudSync(libraryId: $libraryId, input: $input) {\n      ...CloudSyncStateFields\n    }\n  }\n": typeof types.SetLibraryCloudSyncDocument,
    "\n  mutation SyncLibraryWithCloud($libraryId: ID!) {\n    syncLibraryWithCloud(libraryId: $libraryId) {\n      ...CloudSyncStateFields\n    }\n  }\n": typeof types.SyncLibraryWithCloudDocument,
    "\n  mutation TestS3Connection($input: S3ConnectionInput!) {\n    testS3Connection(input: $input) {\n      success\n      errorCode\n      audioFiles\n      truncated\n    }\n  }\n": typeof types.TestS3ConnectionDocument,
    "\n  query S3LibraryAvailability {\n    s3LibraryAvailability {\n      canCreate\n      errorCode\n    }\n  }\n": typeof types.S3LibraryAvailabilityDocument,
    "\n  query BackupProviders($language: String) {\n    backupProviders(language: $language) {\n      id\n      name\n    }\n  }\n": typeof types.BackupProvidersDocument,
    "\n  mutation CreateS3Library($input: CreateS3LibraryInput!) {\n    createS3Library(input: $input) {\n      id\n    }\n  }\n": typeof types.CreateS3LibraryDocument,
    "\n  mutation RefreshUltimateCloud {\n    refreshUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n": typeof types.RefreshUltimateCloudDocument,
    "\n  mutation ResolvePreviousSqlite($input: ResolvePreviousSqliteInput!) {\n    resolvePreviousSqlite(input: $input) {\n      ...DatabaseStatusFields\n    }\n  }\n": typeof types.ResolvePreviousSqliteDocument,
    "\n  fragment DatabaseRecoveryFields on DatabaseRecoveryStatus {\n    supported\n    uncleanShutdown\n    uncleanShutdownStartedAt\n    lastRepairAcknowledged\n    autoRepair\n    lastRepair {\n      at\n      trigger\n      succeeded\n      method\n      backupDirectory\n      integrityErrors\n      fixedValues\n      lostRows\n      removedOrphans\n      error\n    }\n  }\n": typeof types.DatabaseRecoveryFieldsFragmentDoc,
    "\n  query DatabaseRecovery {\n    databaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n": typeof types.DatabaseRecoveryDocument,
    "\n  mutation CheckDatabase {\n    checkDatabase {\n      ok\n      readable\n      integrityErrors\n      invalidValues {\n        table\n        column\n        kind\n        rows\n      }\n    }\n  }\n": typeof types.CheckDatabaseDocument,
    "\n  mutation RequestDatabaseRepair {\n    requestDatabaseRepair {\n      restartRequired\n    }\n  }\n": typeof types.RequestDatabaseRepairDocument,
    "\n  mutation AcknowledgeDatabaseRecovery {\n    acknowledgeDatabaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n": typeof types.AcknowledgeDatabaseRecoveryDocument,
    "\n  fragment BackupJobFields on BackupJob {\n    id\n    backupId\n    backupName\n    status\n    trigger\n    snapshot\n    requestedAt\n    startedAt\n    finishedAt\n    files\n    copied\n    unchanged\n    versioned\n    skipped\n    failed\n    bytes\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n": typeof types.BackupJobFieldsFragmentDoc,
    "\n  fragment BackupDestinationFields on BackupDestinationInfo {\n    id\n    name\n    kind\n    location\n    backups\n    createdAt\n  }\n": typeof types.BackupDestinationFieldsFragmentDoc,
    "\n  fragment BackupFields on BackupDefinition {\n    id\n    name\n    destination {\n      id\n      name\n      kind\n    }\n    scope\n    items {\n      id\n      name\n    }\n    includeUserData\n    includeServer\n    schedule\n    intervalHours\n    timeOfDay\n    dayOfWeek\n    timeZone\n    retentionDays\n    enabled\n    folder\n    createdAt\n    nextRunAt\n    lastRun {\n      ...BackupJobFields\n    }\n  }\n": typeof types.BackupFieldsFragmentDoc,
    "\n  fragment RestoreJobFields on RestoreJobInfo {\n    id\n    backupName\n    snapshot\n    status\n    files\n    userData\n    filesTotal\n    restored\n    identical\n    renamed\n    filesFailed\n    ratings\n    playCounts\n    plays\n    playlists\n    unmatched\n    requestedAt\n    finishedAt\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n": typeof types.RestoreJobFieldsFragmentDoc,
    "\n  fragment BackupGuestFields on BackupGuest {\n    peerId\n    name\n    folder\n    usedBytes\n    quotaBytes\n    revoked\n    lastSeenAt\n  }\n": typeof types.BackupGuestFieldsFragmentDoc,
    "\n  query BackupsPage {\n    backupDestinations {\n      ...BackupDestinationFields\n    }\n    backups {\n      ...BackupFields\n    }\n    restoreJobs {\n      ...RestoreJobFields\n    }\n    backupGuests {\n      ...BackupGuestFields\n    }\n    serverInfo {\n      capabilities\n    }\n  }\n": typeof types.BackupsPageDocument,
    "\n  query BackupsOverview {\n    backups {\n      id\n      name\n      enabled\n      schedule\n      nextRunAt\n      lastRun {\n        id\n        status\n        finishedAt\n        requestedAt\n      }\n    }\n  }\n": typeof types.BackupsOverviewDocument,
    "\n  query BackupOptions {\n    libraries {\n      id\n      name\n      disabled\n      personal\n      sources {\n        id\n        kind\n        location\n      }\n    }\n    playlists {\n      id\n      name\n      trackCount\n      owner {\n        id\n        name\n      }\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n  }\n": typeof types.BackupOptionsDocument,
    "\n  query BackupAlbumSearch($search: String!) {\n    albums(search: $search, first: 20) {\n      items {\n        id\n        title\n        year\n        artist {\n          name\n        }\n      }\n    }\n  }\n": typeof types.BackupAlbumSearchDocument,
    "\n  query BackupRuns($backupId: ID!) {\n    backupRuns(backupId: $backupId) {\n      ...BackupJobFields\n    }\n  }\n": typeof types.BackupRunsDocument,
    "\n  subscription BackupJobUpdated {\n    backupJobUpdated {\n      ...BackupJobFields\n    }\n  }\n": typeof types.BackupJobUpdatedDocument,
    "\n  subscription RestoreJobUpdated {\n    restoreJobUpdated {\n      ...RestoreJobFields\n    }\n  }\n": typeof types.RestoreJobUpdatedDocument,
    "\n  mutation CreateBackupDestination($input: CreateBackupDestinationInput!) {\n    createBackupDestination(input: $input) {\n      ...BackupDestinationFields\n    }\n  }\n": typeof types.CreateBackupDestinationDocument,
    "\n  mutation TestBackupDestination($id: ID!) {\n    testBackupDestination(id: $id) {\n      success\n      errorCode\n    }\n  }\n": typeof types.TestBackupDestinationDocument,
    "\n  mutation DeleteBackupDestination($id: ID!) {\n    deleteBackupDestination(id: $id)\n  }\n": typeof types.DeleteBackupDestinationDocument,
    "\n  mutation CreateBackup($input: CreateBackupInput!) {\n    createBackup(input: $input) {\n      ...BackupFields\n    }\n  }\n": typeof types.CreateBackupDocument,
    "\n  mutation UpdateBackup($id: ID!, $input: UpdateBackupInput!) {\n    updateBackup(id: $id, input: $input) {\n      ...BackupFields\n    }\n  }\n": typeof types.UpdateBackupDocument,
    "\n  mutation DeleteBackup($id: ID!) {\n    deleteBackup(id: $id)\n  }\n": typeof types.DeleteBackupDocument,
    "\n  mutation RunBackup($id: ID!) {\n    runBackup(id: $id) {\n      ...BackupJobFields\n    }\n  }\n": typeof types.RunBackupDocument,
    "\n  mutation CancelBackupRun($id: ID!) {\n    cancelBackupRun(id: $id) {\n      ...BackupJobFields\n    }\n  }\n": typeof types.CancelBackupRunDocument,
    "\n  mutation CreateBackupInvitation($input: CreateBackupInvitationInput!) {\n    createBackupInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n": typeof types.CreateBackupInvitationDocument,
    "\n  query StoredBackups($destinationId: ID!) {\n    storedBackups(destinationId: $destinationId) {\n      folder\n      id\n      name\n      scope\n      machine\n      arcanistVersion\n      updatedAt\n      snapshots {\n        name\n        createdAt\n        files\n        bytes\n        userData\n        server\n      }\n      libraries {\n        folder\n        name\n        sourceId\n      }\n    }\n  }\n": typeof types.StoredBackupsDocument,
    "\n  query BackupSnapshotContents($destinationId: ID!, $folder: String!, $snapshot: String!) {\n    backupSnapshotContents(destinationId: $destinationId, folder: $folder, snapshot: $snapshot) {\n      libraries {\n        folder\n        name\n        files\n        bytes\n      }\n      albums {\n        id\n        title\n        artist\n        year\n        paths\n      }\n      playlists {\n        owner\n        name\n        tracks\n        paths\n      }\n      users {\n        userName\n        displayName\n        ratings\n        plays\n        playlists\n        userId\n      }\n    }\n  }\n": typeof types.BackupSnapshotContentsDocument,
    "\n  mutation StartRestore($input: StartRestoreInput!) {\n    startRestore(input: $input) {\n      ...RestoreJobFields\n    }\n  }\n": typeof types.StartRestoreDocument,
    "\n  mutation CancelRestore($id: ID!) {\n    cancelRestore(id: $id) {\n      ...RestoreJobFields\n    }\n  }\n": typeof types.CancelRestoreDocument,
    "\n  fragment ServerAudioStatusFields on ServerAudioStatus {\n    enabled\n    available\n    unavailableReason\n    devices {\n      id\n      name\n      isDefault\n      sampleRate\n      channels\n    }\n    deviceId\n    device\n    deviceError\n    name\n    customName\n    volume\n    muted\n    connectAccounts\n  }\n": typeof types.ServerAudioStatusFieldsFragmentDoc,
    "\n  query ServerAudio {\n    serverAudio {\n      ...ServerAudioStatusFields\n    }\n  }\n": typeof types.ServerAudioDocument,
    "\n  mutation SetServerAudioSettings($input: ServerAudioSettingsInput!) {\n    setServerAudioSettings(input: $input) {\n      ...ServerAudioStatusFields\n    }\n  }\n": typeof types.SetServerAudioSettingsDocument,
    "\n  mutation TestServerAudio {\n    testServerAudio\n  }\n": typeof types.TestServerAudioDocument,
    "\n  query StorageUsage($refresh: Boolean!) {\n    storageUsage(refresh: $refresh) {\n      dataDirectory\n      arcanistBytes\n      musicBytes\n      measuredAt\n      parts {\n        kind\n        bytes\n      }\n      disk {\n        totalBytes\n        freeBytes\n      }\n      database {\n        provider\n        version\n        sizeBytes\n        tables {\n          name\n          rows\n        }\n      }\n      catalog {\n        libraries\n        tracks\n        albums\n        artists\n        files\n        missingFiles\n        playlists\n        users\n        plays\n        ratings\n      }\n      libraries {\n        id\n        name\n        kind\n        files\n        bytes\n      }\n    }\n  }\n": typeof types.StorageUsageDocument,
    "\n  fragment AiStatusFields on AiStatus {\n    enabled\n    activity\n    songsPerMinute\n    lastAnalyzedAt\n    error\n    maxThreads\n    progress {\n      analysisVersion\n      analyzed\n      pending\n      failed\n    }\n    settings {\n      threads\n      pauseWhileScanning\n      pauseWhileStreaming\n      onDemandSources\n      shareServerStats\n    }\n  }\n": typeof types.AiStatusFieldsFragmentDoc,
    "\n  query AiStatus {\n    aiStatus {\n      ...AiStatusFields\n    }\n  }\n": typeof types.AiStatusDocument,
    "\n  mutation SetAiSettings($input: SetAiSettingsInput!) {\n    setAiSettings(input: $input) {\n      ...AiStatusFields\n    }\n  }\n": typeof types.SetAiSettingsDocument,
    "\n  mutation ReanalyzeTracks {\n    reanalyzeTracks {\n      ...AiStatusFields\n    }\n  }\n": typeof types.ReanalyzeTracksDocument,
    "\n  query AiTrackSearch($search: String!) {\n    tracks(search: $search, first: 8) {\n      items {\n        id\n        title\n        durationMs\n        artists {\n          name\n          role\n        }\n        album {\n          title\n        }\n      }\n    }\n  }\n": typeof types.AiTrackSearchDocument,
    "\n  fragment TrackAnalysisFields on TrackAnalysisResult {\n    trackId\n    status\n    stale\n    position\n    errorCode\n    analysisVersion\n    analyzedAt\n    durationSeconds\n    musicStart\n    musicEnd\n    tempo {\n      bpm\n      confidence\n      stable\n      beatsPerBar\n      firstBeat\n      firstDownbeat\n      beats\n      downbeats\n    }\n    loudness {\n      integratedLufs\n      range\n      truePeakDb\n    }\n    key {\n      tonic\n      mode\n      camelot\n      confidence\n    }\n    energy {\n      stepSeconds\n      values\n    }\n    vocals {\n      stepSeconds\n      presence\n    }\n    silences {\n      start\n      end\n      kind\n    }\n    fades {\n      fadeInEnd\n      fadeOutStart\n    }\n    sections {\n      start\n      end\n      label\n      name\n      energy\n      trend\n      occurrence\n    }\n    highlight {\n      start\n      end\n      confidence\n    }\n    mixPoints {\n      introEnd\n      outroStart\n      mixIn\n      mixOut\n    }\n    scratchCues {\n      t\n      duration\n      kind\n      isolation\n      strength\n    }\n  }\n": typeof types.TrackAnalysisFieldsFragmentDoc,
    "\n  query TrackAnalysis($trackId: ID!) {\n    trackAnalysis(\n      trackId: $trackId\n      include: \"beats,energy,vocals,sections,silences,cues,loudness,key\"\n    ) {\n      ...TrackAnalysisFields\n    }\n  }\n": typeof types.TrackAnalysisDocument,
    "\n  mutation PrioritizeTrackAnalysis($trackId: ID!) {\n    prioritizeTrackAnalysis(trackId: $trackId) {\n      ...TrackAnalysisFields\n    }\n  }\n": typeof types.PrioritizeTrackAnalysisDocument,
    "\n  query UploadLog($input: UploadLogInput) {\n    uploads(input: $input) {\n      totalCount\n      active\n      nextCursor\n      items {\n        id\n        origin\n        source\n        status\n        name\n        size\n        libraryId\n        libraryName\n        userId\n        userName\n        path\n        errorCode\n        createdAt\n        updatedAt\n        track {\n          id\n          title\n          artists {\n            name\n          }\n        }\n      }\n    }\n  }\n": typeof types.UploadLogDocument,
    "\n  query UploadLibraries {\n    libraries {\n      id\n      name\n      canUpload\n      virtual\n    }\n  }\n": typeof types.UploadLibrariesDocument,
    "\n  fragment OpenSourceModeFields on OpenSourceMode {\n    enabled\n    setByEnvironment\n    edition\n    components {\n      kind\n      id\n      name\n      license\n      active\n    }\n  }\n": typeof types.OpenSourceModeFieldsFragmentDoc,
    "\n  query OpenSourceMode {\n    openSourceMode {\n      ...OpenSourceModeFields\n    }\n  }\n": typeof types.OpenSourceModeDocument,
    "\n  mutation SetOpenSourceMode($input: SetOpenSourceModeInput!) {\n    setOpenSourceMode(input: $input) {\n      ...OpenSourceModeFields\n    }\n  }\n": typeof types.SetOpenSourceModeDocument,
    "\n  fragment MigrationCodeInfoFields on MigrationCodeInfo {\n    id\n    createdAt\n    expiresAt\n    revokedAt\n    lastUsedAt\n    lastUsedBy\n    active\n  }\n": typeof types.MigrationCodeInfoFieldsFragmentDoc,
    "\n  query MigrationCodes {\n    migrationCodes {\n      ...MigrationCodeInfoFields\n    }\n  }\n": typeof types.MigrationCodesDocument,
    "\n  mutation CreateMigrationCode {\n    createMigrationCode {\n      id\n      code\n      expiresAt\n      addresses\n      p2PLink\n    }\n  }\n": typeof types.CreateMigrationCodeDocument,
    "\n  mutation RevokeMigrationCode($id: ID!) {\n    revokeMigrationCode(id: $id)\n  }\n": typeof types.RevokeMigrationCodeDocument,
    "\n  query ArcanistServers {\n    arcanistServers {\n      name\n      url\n      nodeId\n      via\n    }\n  }\n": typeof types.ArcanistServersDocument,
    "\n  fragment ArcanistSourceAnalysisFields on ArcanistSourceAnalysis {\n    serverName\n    version\n    viaP2P\n    libraries {\n      id\n      name\n      visibleToAll\n      files\n      bytes\n      tracks\n      sameName\n    }\n    users {\n      id\n      userName\n      displayName\n      role\n      isDisabled\n      hasPassword\n      secondFactor\n      exists\n    }\n    extensions {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    players {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    defaultPlayer\n  }\n": typeof types.ArcanistSourceAnalysisFieldsFragmentDoc,
    "\n  query AnalyzeArcanistServer($input: ArcanistSourceInput!) {\n    analyzeArcanistServer(input: $input) {\n      ...ArcanistSourceAnalysisFields\n    }\n  }\n": typeof types.AnalyzeArcanistServerDocument,
    "\n  fragment ArcanistImportJobFields on ArcanistImportJob {\n    id\n    sourceName\n    sourceVersion\n    status\n    createdAt\n    finishedAt\n    errorCode\n    libraries\n    usersCreated\n    usersMapped\n    librariesCreated\n    settingsApplied\n    extensionsInstalled\n    playersInstalled\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    bytesTotal\n    copiedBytes\n    ratings\n    playCounts\n    plays\n    playlists\n    wishes\n    unmatched\n    canRetry\n    failures {\n      path\n      reason\n    }\n  }\n": typeof types.ArcanistImportJobFieldsFragmentDoc,
    "\n  query ArcanistImports {\n    arcanistImports {\n      ...ArcanistImportJobFields\n    }\n  }\n": typeof types.ArcanistImportsDocument,
    "\n  mutation StartArcanistImport($input: StartArcanistImportInput!) {\n    startArcanistImport(input: $input) {\n      ...ArcanistImportJobFields\n    }\n  }\n": typeof types.StartArcanistImportDocument,
    "\n  mutation CancelArcanistImport($id: ID!) {\n    cancelArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n": typeof types.CancelArcanistImportDocument,
    "\n  mutation RetryArcanistImport($id: ID!) {\n    retryArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n": typeof types.RetryArcanistImportDocument,
    "\n  mutation DeleteArcanistImport($id: ID!) {\n    deleteArcanistImport(id: $id)\n  }\n": typeof types.DeleteArcanistImportDocument,
    "\n  query LyricsTiming {\n    lyricsTiming {\n      withLyrics\n      timed\n      aligned\n      untimed\n      waiting\n      extensionId\n      extension\n    }\n  }\n": typeof types.LyricsTimingDocument,
    "\n  fragment VideoClipFields on VideoClip {\n    id\n    title\n    artist\n    durationMs\n    width\n    height\n    isLive\n    artworkId\n    libraryId\n    path\n    trackId\n    recordingId\n    linkMethod\n    linkLocked\n    sync\n    syncMethod\n    manualOffsetMs\n    coverage\n    audioMode\n    streamUrl\n    trackAudioUrl\n    videoAudioUrl\n    hlsUrl\n    versions {\n      name\n      height\n      width\n      bitRate\n      codec\n      prepared\n    }\n    addedAt\n    canManage\n    song {\n      id\n      title\n      artist\n      albumId\n      album\n      year\n      artworkId\n      durationMs\n    }\n  }\n": typeof types.VideoClipFieldsFragmentDoc,
    "\n  query MusicVideos($input: MusicVideosInput) {\n    musicVideos(input: $input) {\n      items {\n        ...VideoClipFields\n      }\n      nextCursor\n      totalCount\n    }\n  }\n": typeof types.MusicVideosDocument,
    "\n  query MusicVideoSyncOverview($libraryId: ID) {\n    musicVideoSyncOverview(libraryId: $libraryId) {\n      available\n      extensionName\n      failing\n      paused\n      total\n      synced\n      manual\n      syncing\n      unsynced\n      notSyncable\n      progress\n      problems\n    }\n    musicVideoSyncQueue(libraryId: $libraryId) {\n      current {\n        videoId\n        title\n        artist\n        stage\n        progress\n        startedAt\n        idleSeconds\n      }\n      problems {\n        videoId\n        title\n        artist\n        problem\n        message\n        attempts\n        failedAt\n        retryAt\n      }\n    }\n  }\n": typeof types.MusicVideoSyncOverviewDocument,
    "\n  mutation RetryMusicVideoSync($videoId: ID) {\n    retryMusicVideoSync(videoId: $videoId)\n  }\n": typeof types.RetryMusicVideoSyncDocument,
    "\n  mutation SkipMusicVideoSync($id: ID!) {\n    skipMusicVideoSync(id: $id)\n  }\n": typeof types.SkipMusicVideoSyncDocument,
    "\n  query MusicVideoLyrics($id: ID!) {\n    musicVideoLyrics(id: $id) {\n      sync\n      pending\n      lines {\n        startMs\n        endMs\n        text\n      }\n    }\n  }\n": typeof types.MusicVideoLyricsDocument,
    "\n  query MyCloudVideoSupport {\n    serverInfo {\n      features\n    }\n  }\n": typeof types.MyCloudVideoSupportDocument,
    "\n  mutation UploadVideosToMyCloud($input: UploadVideosToMyCloudInput!) {\n    uploadVideosToMyCloud(input: $input) {\n      id\n      videoId\n      status\n      errorCode\n    }\n  }\n": typeof types.UploadVideosToMyCloudDocument,
    "\n  query MyCloudVideoUploads {\n    myUploads(first: 50) {\n      items {\n        id\n        videoId\n        status\n        errorCode\n      }\n    }\n  }\n": typeof types.MyCloudVideoUploadsDocument,
    "\n  query MusicVideo($id: ID!) {\n    musicVideo(id: $id) {\n      ...VideoClipFields\n      segments {\n        videoStartMs\n        videoEndMs\n        source\n        trackStartMs\n        rate\n        similarity\n      }\n    }\n  }\n": typeof types.MusicVideoDocument,
    "\n  mutation LinkMusicVideo($id: ID!, $trackId: ID) {\n    linkMusicVideo(id: $id, trackId: $trackId) {\n      id\n    }\n  }\n": typeof types.LinkMusicVideoDocument,
    "\n  mutation UnlockMusicVideo($id: ID!) {\n    unlockMusicVideo(id: $id) {\n      id\n    }\n  }\n": typeof types.UnlockMusicVideoDocument,
    "\n  mutation SetMusicVideoLive($id: ID!, $live: Boolean!) {\n    setMusicVideoLive(id: $id, live: $live) {\n      id\n    }\n  }\n": typeof types.SetMusicVideoLiveDocument,
    "\n  mutation RealignMusicVideo($id: ID!) {\n    realignMusicVideo(id: $id) {\n      id\n    }\n  }\n": typeof types.RealignMusicVideoDocument,
    "\n  mutation SetMusicVideoSyncOffset($id: ID!, $offsetMs: Int) {\n    setMusicVideoSyncOffset(id: $id, offsetMs: $offsetMs) {\n      id\n    }\n  }\n": typeof types.SetMusicVideoSyncOffsetDocument,
    "\n  query VideoSongStream($id: ID!) {\n    track(id: $id) {\n      id\n      streamUrl\n    }\n  }\n": typeof types.VideoSongStreamDocument,
    "\n  mutation DeleteMusicVideo($id: ID!) {\n    deleteMusicVideo(id: $id)\n  }\n": typeof types.DeleteMusicVideoDocument,
    "\n  query VideoSettings {\n    videoSettings {\n      defaultAudio\n      cacheMaxBytes\n      cacheMaxAgeDays\n      prepareLibraryIds\n      prepareHeights\n      prepareWhenPlayed\n      cacheBytes\n      preparedBytes\n      videos\n      linked\n      aligned\n      pending\n      syncAvailable\n    }\n  }\n": typeof types.VideoSettingsDocument,
    "\n  mutation SetVideoSettings($input: VideoSettingsInput!) {\n    setVideoSettings(input: $input) {\n      defaultAudio\n    }\n  }\n": typeof types.SetVideoSettingsDocument,
    "\n  query MyVideoSettings {\n    myVideoSettings {\n      audio\n      serverDefault\n      effective\n    }\n  }\n": typeof types.MyVideoSettingsDocument,
    "\n  mutation SetMyVideoSettings($audio: VideoAudioMode) {\n    setMyVideoSettings(audio: $audio) {\n      audio\n      serverDefault\n      effective\n    }\n  }\n": typeof types.SetMyVideoSettingsDocument,
    "\n  query LyricsDrafts($offset: Int, $first: Int) {\n    lyricsDrafts(offset: $offset, first: $first) {\n      totalCount\n      items {\n        trackId\n        title\n        artist\n        album\n        artworkId\n        durationMs\n        lines\n        uncertain\n        language\n        createdAt\n        updatedAt\n        editedBy\n      }\n    }\n  }\n": typeof types.LyricsDraftsDocument,
    "\n  query LyricsReview($trackId: ID!) {\n    track(id: $trackId) {\n      id\n      title\n      durationMs\n      streamUrl\n      artworkId\n      artists {\n        name\n        role\n      }\n      album {\n        title\n      }\n    }\n    lyricsTranscription(trackId: $trackId) {\n      ...LyricsTranscriptionFields\n    }\n  }\n": typeof types.LyricsReviewDocument,
    "\n  fragment LyricsTranscriptionFields on LyricsTranscriptionStatus {\n    trackId\n    state\n    reason\n    canRequest\n    canReview\n    draft {\n      language\n      model\n      createdAt\n      updatedAt\n      editedBy\n      lines {\n        timeMs\n        text\n        confidence\n      }\n    }\n  }\n": typeof types.LyricsTranscriptionFieldsFragmentDoc,
    "\n  mutation SaveLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]!) {\n    saveLyricsDraft(trackId: $trackId, lines: $lines) {\n      ...LyricsTranscriptionFields\n    }\n  }\n": typeof types.SaveLyricsDraftDocument,
    "\n  mutation AcceptLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]) {\n    acceptLyricsDraft(trackId: $trackId, lines: $lines) {\n      trackId\n      source\n    }\n  }\n": typeof types.AcceptLyricsDraftDocument,
    "\n  mutation DiscardLyricsDraft($trackId: ID!, $again: Boolean) {\n    discardLyricsDraft(trackId: $trackId, again: $again) {\n      ...LyricsTranscriptionFields\n    }\n  }\n": typeof types.DiscardLyricsDraftDocument,
};
const documents: Documents = {
    "\n  fragment ScanJobFields on ScanJob {\n    id\n    libraryId\n    kind\n    status\n    requestedAt\n    startedAt\n    finishedAt\n    filesSeen\n    filesAdded\n    filesUpdated\n    filesMissing\n    errors\n    errorCode\n    progress {\n      phase\n      filesFound\n      filesToRead\n      filesRead\n    }\n  }\n": types.ScanJobFieldsFragmentDoc,
    "\n  query ServerInfo {\n    serverInfo {\n      name\n      version\n      apiVersion\n      sourceUrl\n    }\n  }\n": types.ServerInfoDocument,
    "\n  query Overview {\n    libraries {\n      id\n    }\n    artists(first: 1) {\n      totalCount\n    }\n    albums(first: 1) {\n      totalCount\n    }\n    tracks(first: 1) {\n      totalCount\n    }\n  }\n": types.OverviewDocument,
    "\n  query Libraries {\n    libraries {\n      id\n      name\n      visibleToAll\n      scanIntervalMinutes\n      watchForChanges\n      createdAt\n      lastScanAt\n      disabled\n      personal\n      sharedBy\n      managedBy\n      sources {\n        id\n        kind\n        location\n      }\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n": types.LibrariesDocument,
    "\n  mutation CreateLibrary($input: CreateLibraryInput!) {\n    createLibrary(input: $input) {\n      id\n    }\n  }\n": types.CreateLibraryDocument,
    "\n  mutation UpdateLibrary($id: ID!, $input: UpdateLibraryInput!) {\n    updateLibrary(id: $id, input: $input) {\n      id\n    }\n  }\n": types.UpdateLibraryDocument,
    "\n  mutation DeleteLibrary($id: ID!) {\n    deleteLibrary(id: $id)\n  }\n": types.DeleteLibraryDocument,
    "\n  mutation AddLibrarySource($libraryId: ID!, $input: LibrarySourceInput!) {\n    addLibrarySource(libraryId: $libraryId, input: $input) {\n      id\n    }\n  }\n": types.AddLibrarySourceDocument,
    "\n  mutation RemoveLibrarySource($id: ID!) {\n    removeLibrarySource(id: $id) {\n      id\n    }\n  }\n": types.RemoveLibrarySourceDocument,
    "\n  fragment LibrarySourceMoveFields on LibrarySourceMove {\n    sourceId\n    libraryId\n    from\n    to\n    keepOriginals\n    phase\n    filesDone\n    filesTotal\n    bytesDone\n    bytesTotal\n    startedAt\n    finishedAt\n    errorCode\n  }\n": types.LibrarySourceMoveFieldsFragmentDoc,
    "\n  query LibrarySourceMoves {\n    librarySourceMoves {\n      ...LibrarySourceMoveFields\n    }\n  }\n": types.LibrarySourceMovesDocument,
    "\n  mutation MoveLibrarySource($id: ID!, $input: MoveLibrarySourceInput!) {\n    moveLibrarySource(id: $id, input: $input) {\n      ...LibrarySourceMoveFields\n    }\n  }\n": types.MoveLibrarySourceDocument,
    "\n  query ServerDirectories($path: String) {\n    serverDirectories(path: $path) {\n      path\n      parent\n      directories {\n        name\n        path\n        isHidden\n      }\n    }\n  }\n": types.ServerDirectoriesDocument,
    "\n  mutation CreateServerDirectory($input: CreateServerDirectoryInput!) {\n    createServerDirectory(input: $input) {\n      name\n      path\n      isHidden\n    }\n  }\n": types.CreateServerDirectoryDocument,
    "\n  query ScanJobs($libraryId: ID, $limit: Int) {\n    scanJobs(libraryId: $libraryId, limit: $limit) {\n      ...ScanJobFields\n    }\n  }\n": types.ScanJobsDocument,
    "\n  mutation StartScan($libraryId: ID!, $full: Boolean!) {\n    startScan(libraryId: $libraryId, full: $full) {\n      ...ScanJobFields\n    }\n  }\n": types.StartScanDocument,
    "\n  mutation CancelScan($id: ID!) {\n    cancelScan(id: $id)\n  }\n": types.CancelScanDocument,
    "\n  subscription ScanJobUpdated {\n    scanJobUpdated {\n      ...ScanJobFields\n    }\n  }\n": types.ScanJobUpdatedDocument,
    "\n  fragment UserFields on UserAccount {\n    id\n    userName\n    displayName\n    role\n    permissions\n    isDisabled\n    createdAt\n    lastLoginAt\n    libraryIds\n    readOnlyLibraryIds\n    hasSecondFactor\n    pendingApproval\n  }\n": types.UserFieldsFragmentDoc,
    "\n  query Users {\n    users {\n      ...UserFields\n    }\n    libraries {\n      id\n      name\n      visibleToAll\n      personal\n    }\n  }\n": types.UsersDocument,
    "\n  mutation CreateUser($input: CreateUserInput!) {\n    createUser(input: $input) {\n      id\n    }\n  }\n": types.CreateUserDocument,
    "\n  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {\n    updateUser(id: $id, input: $input) {\n      id\n    }\n  }\n": types.UpdateUserDocument,
    "\n  mutation SetUserLibraries($id: ID!, $input: SetUserLibrariesInput!) {\n    setUserLibraries(id: $id, input: $input) {\n      id\n      libraryIds\n      readOnlyLibraryIds\n    }\n  }\n": types.SetUserLibrariesDocument,
    "\n  mutation ResetUserPassword($id: ID!, $input: ResetUserPasswordInput!) {\n    resetUserPassword(id: $id, input: $input)\n  }\n": types.ResetUserPasswordDocument,
    "\n  mutation DeleteUser($id: ID!) {\n    deleteUser(id: $id)\n  }\n": types.DeleteUserDocument,
    "\n  mutation ApproveUser($id: ID!, $input: ApproveUserInput) {\n    approveUser(id: $id, input: $input) {\n      ...UserFields\n    }\n  }\n": types.ApproveUserDocument,
    "\n  query Invitations($all: Boolean) {\n    invitations(all: $all) {\n      id\n      note\n      createdAt\n      expiresAt\n      state\n      createdBy\n      usedBy\n    }\n    sharing {\n      ...SharingFields\n    }\n  }\n": types.InvitationsDocument,
    "\n  mutation CreateInvitation($input: CreateInvitationInput) {\n    createInvitation(input: $input) {\n      id\n      code\n      url\n      serverUrl\n      expiresAt\n      signupAllowed\n    }\n  }\n": types.CreateInvitationDocument,
    "\n  mutation RevokeInvitation($id: ID!) {\n    revokeInvitation(id: $id)\n  }\n": types.RevokeInvitationDocument,
    "\n  query MySessions {\n    mySessions {\n      id\n      deviceName\n      userAgent\n      ipAddress\n      createdAt\n      lastSeenAt\n      expiresAt\n      isCurrent\n    }\n  }\n": types.MySessionsDocument,
    "\n  mutation RevokeMySession($id: ID!) {\n    revokeMySession(id: $id)\n  }\n": types.RevokeMySessionDocument,
    "\n  mutation ChangeMyPassword($input: ChangeMyPasswordInput!) {\n    changeMyPassword(input: $input)\n  }\n": types.ChangeMyPasswordDocument,
    "\n  fragment AnalysisProgressFields on AnalysisProgress {\n    activity\n    enabled\n    pending\n    analyzed\n    needsFfmpeg\n    failed\n    filesPerMinute\n    lastAnalyzedAt\n    error\n  }\n": types.AnalysisProgressFieldsFragmentDoc,
    "\n  query AnalysisProgress {\n    analysisProgress {\n      ...AnalysisProgressFields\n    }\n  }\n": types.AnalysisProgressDocument,
    "\n  mutation SetAnalysisEnabled($enabled: Boolean!) {\n    setAnalysisEnabled(enabled: $enabled) {\n      ...AnalysisProgressFields\n    }\n  }\n": types.SetAnalysisEnabledDocument,
    "\n  subscription AnalysisProgressChanged {\n    analysisProgressChanged {\n      ...AnalysisProgressFields\n    }\n  }\n": types.AnalysisProgressChangedDocument,
    "\n  fragment FfmpegStatusFields on FfmpegStatus {\n    available\n    path\n    version\n    source\n    configuredPath\n    configuredPathWorks\n    canDownload\n    outdated\n    recommendedVersion\n    downloaded\n    features {\n      kind\n      encoder\n    }\n    download {\n      state\n      bytesReceived\n      totalBytes\n      version\n      error\n    }\n  }\n": types.FfmpegStatusFieldsFragmentDoc,
    "\n  fragment ServerConfigurationFields on ServerConfiguration {\n    panelMode\n    requireSecondFactor\n    defaultLanguage\n    ratingMode\n    shareAnonymousStatistics\n    ffmpegPath\n    onlineServices {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    privacy {\n      noTelemetry\n      externalServices\n    }\n  }\n": types.ServerConfigurationFieldsFragmentDoc,
    "\n  query Privacy {\n    privacy {\n      noTelemetry\n      externalServices\n    }\n    anonymousStatistics\n  }\n": types.PrivacyDocument,
    "\n  mutation SetPrivacy($input: SetPrivacyInput!) {\n    setPrivacy(input: $input) {\n      noTelemetry\n      externalServices\n    }\n  }\n": types.SetPrivacyDocument,
    "\n  query SetupExtras {\n    users {\n      id\n      userName\n      displayName\n      role\n    }\n    p2pStatus {\n      enabled\n      customName\n      relay\n      relayUrl\n      bandwidthKbps\n      maxStreams\n    }\n    extensions {\n      id\n      builtIn\n      enabled\n    }\n  }\n": types.SetupExtrasDocument,
    "\n  query ServerConfiguration {\n    serverConfiguration {\n      ...ServerConfigurationFields\n    }\n  }\n": types.ServerConfigurationDocument,
    "\n  mutation ReconfigureServer($input: ReconfigureServerInput!) {\n    reconfigureServer(input: $input) {\n      ...ServerConfigurationFields\n    }\n  }\n": types.ReconfigureServerDocument,
    "\n  mutation SetAnonymousStatistics($enabled: Boolean!) {\n    setAnonymousStatistics(enabled: $enabled)\n  }\n": types.SetAnonymousStatisticsDocument,
    "\n  mutation ResetSettings {\n    resetSettings {\n      restartRequired\n    }\n  }\n": types.ResetSettingsDocument,
    "\n  mutation ResetUserData {\n    resetUserData {\n      restartRequired\n    }\n  }\n": types.ResetUserDataDocument,
    "\n  mutation FactoryReset($input: FactoryResetInput!) {\n    factoryReset(input: $input) {\n      restartRequired\n    }\n  }\n": types.FactoryResetDocument,
    "\n  query Ffmpeg {\n    ffmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n": types.FfmpegDocument,
    "\n  mutation SetFfmpegPath($path: String) {\n    setFfmpegPath(path: $path) {\n      ...FfmpegStatusFields\n    }\n  }\n": types.SetFfmpegPathDocument,
    "\n  mutation RemoveDownloadedFfmpeg {\n    removeDownloadedFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n": types.RemoveDownloadedFfmpegDocument,
    "\n  mutation InstallFfmpeg {\n    installFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n": types.InstallFfmpegDocument,
    "\n  fragment DuplicateTrackFields on Track {\n    id\n    title\n    durationMs\n    trackNumber\n    discNumber\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n    files {\n      id\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      libraryId\n      path\n      size\n      cueTrack\n      shared\n    }\n  }\n": types.DuplicateTrackFieldsFragmentDoc,
    "\n  query LibraryDuplicates($input: LibraryDuplicatesInput) {\n    libraryDuplicates(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        track {\n          ...DuplicateTrackFields\n        }\n        libraries {\n          id\n          name\n          visibleToAll\n          canDelete\n          losingUsers {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n": types.LibraryDuplicatesDocument,
    "\n  mutation DeleteTrackCopies($id: ID!, $libraryId: ID) {\n    deleteTrack(id: $id, libraryId: $libraryId)\n  }\n": types.DeleteTrackCopiesDocument,
    "\n  query DuplicateCandidates($status: DuplicateStatus, $skip: Int) {\n    duplicateCandidates(status: $status, first: 100, skip: $skip) {\n      id\n      similarity\n      status\n      detectedAt\n      shareableFileIds\n      shareBlocked\n      trackA {\n        ...DuplicateTrackFields\n      }\n      trackB {\n        ...DuplicateTrackFields\n      }\n    }\n  }\n": types.DuplicateCandidatesDocument,
    "\n  mutation MergeDuplicate($id: ID!, $keepTrackId: ID!) {\n    mergeDuplicate(id: $id, keepTrackId: $keepTrackId) {\n      id\n    }\n  }\n": types.MergeDuplicateDocument,
    "\n  mutation DismissDuplicate($id: ID!) {\n    dismissDuplicate(id: $id)\n  }\n": types.DismissDuplicateDocument,
    "\n  mutation ShareDuplicateFile($id: ID!, $fileId: ID!) {\n    shareDuplicateFile(id: $id, fileId: $fileId)\n  }\n": types.ShareDuplicateFileDocument,
    "\n  query TrackCopies($input: LibraryDuplicatesInput) {\n    trackCopies(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        deletableFileIds\n        track {\n          ...DuplicateTrackFields\n        }\n      }\n    }\n  }\n": types.TrackCopiesDocument,
    "\n  mutation DeleteTrackFile($fileId: ID!) {\n    deleteTrackFile(fileId: $fileId)\n  }\n": types.DeleteTrackFileDocument,
    "\n  mutation RescanDuplicates {\n    rescanDuplicates\n  }\n": types.RescanDuplicatesDocument,
    "\n  fragment OnlineServicesFields on OnlineServicesStatus {\n    settings {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    hasAcoustIdKey\n    hasOwnAcoustIdKey\n    services {\n      service\n      enabled\n      ready\n      pending\n      found\n      notFound\n      failed\n      lastRequestAt\n      lastError\n    }\n  }\n": types.OnlineServicesFieldsFragmentDoc,
    "\n  query OnlineServices {\n    onlineServices {\n      ...OnlineServicesFields\n    }\n  }\n": types.OnlineServicesDocument,
    "\n  mutation SetOnlineServices($input: SetOnlineServicesInput!) {\n    setOnlineServices(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n": types.SetOnlineServicesDocument,
    "\n  mutation SetAcoustIdKey($input: SetAcoustIdKeyInput!) {\n    setAcoustIdKey(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n": types.SetAcoustIdKeyDocument,
    "\n  fragment OrganizeRunFields on OrganizeRun {\n    id\n    libraryId\n    kind\n    status\n    template\n    startedAt\n    finishedAt\n    undoneAt\n    total\n    moved\n    failed\n    errorCode\n  }\n": types.OrganizeRunFieldsFragmentDoc,
    "\n  query OrganizePreview($libraryId: ID!, $template: String) {\n    organizePreview(libraryId: $libraryId, template: $template) {\n      template\n      filesToMove\n      filesInPlace\n      otherFilesToMove\n      unavailableSourceIds\n      moves {\n        sourceId\n        from\n        to\n      }\n    }\n  }\n": types.OrganizePreviewDocument,
    "\n  query OrganizeRuns($libraryId: ID!) {\n    organizeRuns(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n": types.OrganizeRunsDocument,
    "\n  mutation UpdateLibraryOrganization($libraryId: ID!, $input: UpdateLibraryOrganizationInput!) {\n    updateLibraryOrganization(libraryId: $libraryId, input: $input) {\n      id\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n": types.UpdateLibraryOrganizationDocument,
    "\n  mutation OrganizeLibrary($libraryId: ID!) {\n    organizeLibrary(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n": types.OrganizeLibraryDocument,
    "\n  mutation UndoOrganizeRun($id: ID!) {\n    undoOrganizeRun(id: $id) {\n      ...OrganizeRunFields\n    }\n  }\n": types.UndoOrganizeRunDocument,
    "\n  fragment DropFolderFields on DropFolder {\n    id\n    path\n    libraryId\n    librarySourceId\n    enabled\n    duplicatePolicy\n    convertTo\n    convertBitRate\n    convertLossy\n    mode\n    kind\n    uploadToCloud\n    uploadAccount\n    createdAt\n    available\n  }\n": types.DropFolderFieldsFragmentDoc,
    "\n  query DropFolders {\n    dropFolders {\n      ...DropFolderFields\n    }\n  }\n": types.DropFoldersDocument,
    "\n  mutation CreateDropFolder($input: DropFolderInput!) {\n    createDropFolder(input: $input) {\n      ...DropFolderFields\n    }\n  }\n": types.CreateDropFolderDocument,
    "\n  mutation UpdateDropFolder($id: ID!, $input: DropFolderInput!) {\n    updateDropFolder(id: $id, input: $input) {\n      ...DropFolderFields\n    }\n  }\n": types.UpdateDropFolderDocument,
    "\n  mutation DeleteDropFolder($id: ID!) {\n    deleteDropFolder(id: $id)\n  }\n": types.DeleteDropFolderDocument,
    "\n  fragment ImportItemFields on ImportItem {\n    id\n    dropFolderId\n    path\n    size\n    status\n    reason\n    destinationPath\n    trackId\n    createdAt\n    updatedAt\n    suggestionState\n    suggestions {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      score\n      recordingMbid\n      releaseMbid\n    }\n    details {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      genre\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      durationMs\n    }\n  }\n": types.ImportItemFieldsFragmentDoc,
    "\n  query ImportQueue($status: ImportStatus) {\n    importSummary {\n      pending\n      needsReview\n      duplicate\n      failed\n      ignored\n      imported\n    }\n    importItems(status: $status, first: 200) {\n      ...ImportItemFields\n    }\n  }\n": types.ImportQueueDocument,
    "\n  mutation AcceptImportItem($id: ID!, $tags: ImportTagsInput) {\n    acceptImportItem(id: $id, tags: $tags) {\n      ...ImportItemFields\n    }\n  }\n": types.AcceptImportItemDocument,
    "\n  mutation RetryImportItem($id: ID!) {\n    retryImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n": types.RetryImportItemDocument,
    "\n  mutation IgnoreImportItem($id: ID!) {\n    ignoreImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n": types.IgnoreImportItemDocument,
    "\n  mutation DiscardImportItem($id: ID!) {\n    discardImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n": types.DiscardImportItemDocument,
    "\n  query RatingMode {\n    serverInfo {\n      ratingMode\n    }\n  }\n": types.RatingModeDocument,
    "\n  mutation SetPanelMode($mode: PanelMode!) {\n    setPanelMode(mode: $mode)\n  }\n": types.SetPanelModeDocument,
    "\n  mutation SetRatingMode($mode: RatingMode!) {\n    setRatingMode(mode: $mode)\n  }\n": types.SetRatingModeDocument,
    "\n  fragment StatsTrackFields on Track {\n    id\n    title\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n  }\n": types.StatsTrackFieldsFragmentDoc,
    "\n  fragment ListeningStatsFields on ListeningStats {\n    period\n    from\n    plays\n    listenedMs\n    distinctTracks\n    skips\n    listeners\n    activeDays\n    playsByHour\n    playsByWeekday\n    topGenres {\n      genre\n      plays\n    }\n    bucket\n    timeline {\n      start\n      plays\n      listenedMs\n    }\n    topTracks {\n      plays\n      track {\n        ...StatsTrackFields\n      }\n    }\n    topArtists {\n      plays\n      artist {\n        id\n        name\n      }\n    }\n    topAlbums {\n      plays\n      album {\n        id\n        title\n        artworkId\n        artist {\n          id\n          name\n        }\n      }\n    }\n  }\n": types.ListeningStatsFieldsFragmentDoc,
    "\n  query ServerStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    serverStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      addedTracks\n      remotePlays\n      remoteListenedMs\n      library {\n        artists\n        albums\n        tracks\n        files\n        durationMs\n        sizeBytes\n        formats {\n          format\n          files\n          sizeBytes\n        }\n      }\n      listening {\n        ...ListeningStatsFields\n      }\n      users {\n        userId\n        userName\n        displayName\n        plays\n        listenedMs\n        lastPlayedAt\n        remote\n        server\n      }\n    }\n  }\n": types.ServerStatsDocument,
    "\n  query MyListeningStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    listeningStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      ...ListeningStatsFields\n    }\n    libraries {\n      id\n      name\n    }\n  }\n": types.MyListeningStatsDocument,
    "\n  query PlayHistory($after: String, $first: Int, $search: String) {\n    playHistory(after: $after, first: $first, search: $search) {\n      totalCount\n      nextCursor\n      items {\n        id\n        playedAt\n        playedMs\n        client\n        track {\n          id\n          title\n          artworkId\n          starred\n          canDelete\n          album {\n            id\n            title\n          }\n          artists {\n            artistId\n            name\n            role\n          }\n        }\n      }\n    }\n  }\n": types.PlayHistoryDocument,
    "\n  mutation DeletePlays($input: DeletePlaysInput!) {\n    deletePlays(input: $input) {\n      deleted\n    }\n  }\n": types.DeletePlaysDocument,
    "\n  mutation ClearPlayHistory {\n    clearPlayHistory {\n      deleted\n    }\n  }\n": types.ClearPlayHistoryDocument,
    "\n  mutation SetTrackStarred($trackId: ID!, $starred: Boolean!) {\n    starTrack(trackId: $trackId, starred: $starred) {\n      id\n      starred\n    }\n  }\n": types.SetTrackStarredDocument,
    "\n  mutation AddStarTracks($input: StarTracksInput!) {\n    addStarTracks(input: $input) {\n      changed\n    }\n  }\n": types.AddStarTracksDocument,
    "\n  query LibrarySummaries {\n    librarySummaries {\n      libraryId\n      tracks\n      albums\n      files\n      sizeBytes\n      durationMs\n      plays\n      listeners\n      lastPlayedAt\n    }\n  }\n": types.LibrarySummariesDocument,
    "\n  fragment AppPasswordFields on AppPassword {\n    id\n    name\n    createdAt\n    lastUsedAt\n  }\n": types.AppPasswordFieldsFragmentDoc,
    "\n  fragment SecondFactorFields on MySecondFactor {\n    enabled\n    totpEnabled\n    totpEnabledAt\n    recoveryCodesLeft\n    required\n    passkeys {\n      id\n      name\n      rpId\n      createdAt\n      lastUsedAt\n    }\n  }\n": types.SecondFactorFieldsFragmentDoc,
    "\n  query MySecondFactor {\n    mySecondFactor {\n      ...SecondFactorFields\n    }\n  }\n": types.MySecondFactorDocument,
    "\n  mutation StartTotpSetup {\n    startTotpSetup {\n      secret\n      uri\n    }\n  }\n": types.StartTotpSetupDocument,
    "\n  mutation ConfirmTotpSetup($code: String!) {\n    confirmTotpSetup(code: $code) {\n      codes\n    }\n  }\n": types.ConfirmTotpSetupDocument,
    "\n  mutation DisableTotp {\n    disableTotp\n  }\n": types.DisableTotpDocument,
    "\n  mutation PasskeyRegistrationOptions {\n    passkeyRegistrationOptions {\n      options\n    }\n  }\n": types.PasskeyRegistrationOptionsDocument,
    "\n  mutation RegisterPasskey($name: String, $attestation: String!) {\n    registerPasskey(name: $name, attestation: $attestation) {\n      recoveryCodes\n    }\n  }\n": types.RegisterPasskeyDocument,
    "\n  mutation RenamePasskey($id: ID!, $name: String!) {\n    renamePasskey(id: $id, name: $name) {\n      id\n    }\n  }\n": types.RenamePasskeyDocument,
    "\n  mutation RemovePasskey($id: ID!) {\n    removePasskey(id: $id)\n  }\n": types.RemovePasskeyDocument,
    "\n  mutation RegenerateRecoveryCodes {\n    regenerateRecoveryCodes {\n      codes\n    }\n  }\n": types.RegenerateRecoveryCodesDocument,
    "\n  mutation ResetUserSecondFactor($userId: ID!) {\n    resetUserSecondFactor(userId: $userId)\n  }\n": types.ResetUserSecondFactorDocument,
    "\n  query SecondFactorPolicy {\n    secondFactorPolicy {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n": types.SecondFactorPolicyDocument,
    "\n  mutation SetSecondFactorPolicy($required: Boolean!) {\n    setSecondFactorPolicy(required: $required) {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n": types.SetSecondFactorPolicyDocument,
    "\n  query AppPasswords {\n    appPasswords {\n      ...AppPasswordFields\n    }\n  }\n": types.AppPasswordsDocument,
    "\n  mutation CreateAppPassword($name: String!) {\n    createAppPassword(name: $name) {\n      secret\n      appPassword {\n        ...AppPasswordFields\n      }\n    }\n  }\n": types.CreateAppPasswordDocument,
    "\n  mutation DeleteAppPassword($id: ID!) {\n    deleteAppPassword(id: $id)\n  }\n": types.DeleteAppPasswordDocument,
    "\n  fragment FrontendFields on Frontend {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    isDefault\n    path\n    installedAt\n    openSource\n    blocked\n    packs {\n      id\n      name\n      description\n      url\n      state\n      files\n      totalFiles\n      bytes\n      totalBytes\n      error\n    }\n  }\n": types.FrontendFieldsFragmentDoc,
    "\n  query Frontends {\n    frontends {\n      ...FrontendFields\n    }\n  }\n": types.FrontendsDocument,
    "\n  mutation InstallFrontendFromUrl($url: String!) {\n    installFrontendFromUrl(url: $url) {\n      ...FrontendFields\n    }\n  }\n": types.InstallFrontendFromUrlDocument,
    "\n  mutation SetDefaultFrontend($id: String!) {\n    setDefaultFrontend(id: $id) {\n      ...FrontendFields\n    }\n  }\n": types.SetDefaultFrontendDocument,
    "\n  mutation StoreFrontendPack($id: String!, $packId: String!) {\n    storeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n": types.StoreFrontendPackDocument,
    "\n  mutation RemoveFrontendPack($id: String!, $packId: String!) {\n    removeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n": types.RemoveFrontendPackDocument,
    "\n  mutation UninstallFrontend($id: String!) {\n    uninstallFrontend(id: $id)\n  }\n": types.UninstallFrontendDocument,
    "\n  fragment ExtensionFields on Extension {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    enabled\n    status\n    errorCode\n    restartRequired\n    routes\n    basePath\n    adminUrl\n    iconUrl\n    managed\n    openSource\n    blocked\n    usesCore\n  }\n": types.ExtensionFieldsFragmentDoc,
    "\n  query Extensions {\n    extensions {\n      ...ExtensionFields\n    }\n  }\n": types.ExtensionsDocument,
    "\n  mutation InstallExtensionFromUrl($url: String!) {\n    installExtensionFromUrl(url: $url) {\n      ...ExtensionFields\n    }\n  }\n": types.InstallExtensionFromUrlDocument,
    "\n  fragment TranscodingFields on TranscodingStatus {\n    cacheBytes\n    cacheFiles\n    working\n    ffmpegAvailable\n    formats\n    settings {\n      cacheEnabled\n      cacheMaxBytes\n      cacheMaxAgeDays\n      pregenerateLibraries\n      pregenerateOnlyLossless\n      pregenerate {\n        format\n        bitRate\n      }\n    }\n    pregenerated {\n      format\n      bitRate\n      done\n      total\n      bytes\n      estimatedBytes\n    }\n  }\n": types.TranscodingFieldsFragmentDoc,
    "\n  query Transcoding {\n    transcoding {\n      ...TranscodingFields\n    }\n  }\n": types.TranscodingDocument,
    "\n  mutation SetTranscodingSettings($input: SetTranscodingSettingsInput!) {\n    setTranscodingSettings(input: $input) {\n      ...TranscodingFields\n    }\n  }\n": types.SetTranscodingSettingsDocument,
    "\n  mutation ClearTranscodeCache {\n    clearTranscodeCache {\n      ...TranscodingFields\n    }\n  }\n": types.ClearTranscodeCacheDocument,
    "\n  fragment ServerUpdateFields on ServerUpdate {\n    enabled\n    currentVersion\n    installKind\n    updateAvailable\n    checkedAt\n    errorCode\n    latest {\n      version\n      name\n      notes\n      url\n      publishedAt\n      prerelease\n    }\n    changes {\n      area\n      text\n      url\n    }\n    moreChanges\n    versionsBehind\n    install {\n      downloads {\n        name\n        url\n        size\n      }\n      commands {\n        kind\n        script\n      }\n      guideUrl\n      updatesItself\n      dataInContainer\n      mounts\n      librariesOutsideMounts\n      selfUpdate\n    }\n  }\n": types.ServerUpdateFieldsFragmentDoc,
    "\n  query ServerUpdateInstall {\n    serverUpdateInstall {\n      state\n      version\n      errorCode\n    }\n  }\n": types.ServerUpdateInstallDocument,
    "\n  mutation InstallServerUpdate {\n    installServerUpdate {\n      state\n      version\n      errorCode\n    }\n  }\n": types.InstallServerUpdateDocument,
    "\n  query ServerUpdate {\n    serverUpdate {\n      ...ServerUpdateFields\n    }\n  }\n": types.ServerUpdateDocument,
    "\n  mutation CheckServerUpdate {\n    checkServerUpdate {\n      ...ServerUpdateFields\n    }\n  }\n": types.CheckServerUpdateDocument,
    "\n  mutation SetServerUpdateSettings($input: SetServerUpdateSettingsInput!) {\n    setServerUpdateSettings(input: $input) {\n      ...ServerUpdateFields\n    }\n  }\n": types.SetServerUpdateSettingsDocument,
    "\n  fragment SharingFields on SharingStatus {\n    publicLinks\n    jamGuests\n    guestAddLimit\n    maxGuests\n    canShareLinks\n    publicUrl\n    publicUrlSetByEnvironment\n    jamDeletePlaylist\n    invitationSignup\n    canInvite\n  }\n": types.SharingFieldsFragmentDoc,
    "\n  query Sharing {\n    sharing {\n      ...SharingFields\n    }\n  }\n": types.SharingDocument,
    "\n  mutation SetSharingSettings($input: SharingSettingsInput!) {\n    setSharingSettings(input: $input) {\n      ...SharingFields\n    }\n  }\n": types.SetSharingSettingsDocument,
    "\n  query ExtensionMarketplace($language: String, $refresh: Boolean) {\n    extensionMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      extensions {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        pricing\n        pricingUrl\n      }\n    }\n  }\n": types.ExtensionMarketplaceDocument,
    "\n  query PlayerMarketplace($language: String, $refresh: Boolean) {\n    playerMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      players {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        isDefault\n        pricing\n        pricingUrl\n      }\n    }\n  }\n": types.PlayerMarketplaceDocument,
    "\n  mutation InstallMarketplacePlayer($input: InstallMarketplacePlayerInput!) {\n    installMarketplacePlayer(input: $input) {\n      id\n      name\n      version\n      isDefault\n    }\n  }\n": types.InstallMarketplacePlayerDocument,
    "\n  mutation InstallMarketplaceExtension($input: InstallMarketplaceExtensionInput!) {\n    installMarketplaceExtension(input: $input) {\n      ...ExtensionFields\n    }\n  }\n": types.InstallMarketplaceExtensionDocument,
    "\n  mutation SetExtensionEnabled($id: String!, $enabled: Boolean!) {\n    setExtensionEnabled(id: $id, enabled: $enabled) {\n      ...ExtensionFields\n    }\n  }\n": types.SetExtensionEnabledDocument,
    "\n  mutation RestartServer {\n    restartServer {\n      restartRequired\n    }\n  }\n": types.RestartServerDocument,
    "\n  mutation UninstallExtension($id: String!) {\n    uninstallExtension(id: $id)\n  }\n": types.UninstallExtensionDocument,
    "\n  fragment MstreamImportJobFields on MstreamImportJob {\n    id\n    kind\n    source\n    status\n    createdAt\n    finishedAt\n    librariesCreated\n    usersCreated\n    playlists\n    ratings\n    plays\n    unmatched\n    errorCode\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    canRetry\n  }\n": types.MstreamImportJobFieldsFragmentDoc,
    "\n  fragment MstreamAnalysisFields on MstreamAnalysis {\n    version\n    libraries {\n      vpath\n      root\n      rootExists\n      sourceId\n      files\n    }\n    users {\n      userName\n      isAdmin\n      vpaths\n      exists\n      canSignIn\n    }\n    playlists\n    ratedTracks\n    playedTracks\n  }\n": types.MstreamAnalysisFieldsFragmentDoc,
    "\n  query MstreamImports {\n    mstreamImports {\n      ...MstreamImportJobFields\n    }\n  }\n": types.MstreamImportsDocument,
    "\n  fragment DlnaImportJobFields on DlnaImportJob {\n    id\n    serverName\n    folders\n    libraryId\n    libraryName\n    status\n    found\n    copied\n    duplicates\n    failed\n    copiedBytes\n    createdAt\n    finishedAt\n    errorCode\n    failures {\n      title\n      artist\n      album\n      reason\n    }\n  }\n": types.DlnaImportJobFieldsFragmentDoc,
    "\n  query DlnaImports {\n    dlnaImports {\n      ...DlnaImportJobFields\n    }\n  }\n": types.DlnaImportsDocument,
    "\n  query DlnaMediaServers {\n    dlnaMediaServers {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n": types.DlnaMediaServersDocument,
    "\n  query DlnaMediaServer($location: String!) {\n    dlnaMediaServer(location: $location) {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n": types.DlnaMediaServerDocument,
    "\n  query BrowseDlnaMediaServer($location: String!, $folderId: String) {\n    browseDlnaMediaServer(location: $location, folderId: $folderId) {\n      id\n      tracks\n      truncated\n      folders {\n        id\n        title\n        childCount\n      }\n    }\n  }\n": types.BrowseDlnaMediaServerDocument,
    "\n  mutation StartDlnaImport($input: StartDlnaImportInput!) {\n    startDlnaImport(input: $input) {\n      ...DlnaImportJobFields\n    }\n  }\n": types.StartDlnaImportDocument,
    "\n  mutation DeleteDlnaImport($id: ID!) {\n    deleteDlnaImport(id: $id)\n  }\n": types.DeleteDlnaImportDocument,
    "\n  mutation DeleteMstreamImport($id: ID!) {\n    deleteMstreamImport(id: $id)\n  }\n": types.DeleteMstreamImportDocument,
    "\n  mutation ClearImportHistory {\n    clearImportHistory\n  }\n": types.ClearImportHistoryDocument,
    "\n  mutation CancelDlnaImport($id: ID!) {\n    cancelDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n": types.CancelDlnaImportDocument,
    "\n  mutation RetryDlnaImport($id: ID!) {\n    retryDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n": types.RetryDlnaImportDocument,
    "\n  mutation AnalyzeMstreamFolder($folder: String!) {\n    analyzeMstreamFolder(folder: $folder) {\n      ...MstreamAnalysisFields\n    }\n  }\n": types.AnalyzeMstreamFolderDocument,
    "\n  mutation AnalyzeMstreamServer($input: MstreamServerInput!) {\n    analyzeMstreamServer(input: $input) {\n      ...MstreamAnalysisFields\n    }\n  }\n": types.AnalyzeMstreamServerDocument,
    "\n  mutation RetryMstreamImport($id: ID!) {\n    retryMstreamImport(id: $id) {\n      ...MstreamImportJobFields\n    }\n  }\n": types.RetryMstreamImportDocument,
    "\n  mutation ImportMstream($input: ImportMstreamInput!) {\n    importMstream(input: $input) {\n      ...MstreamImportJobFields\n    }\n  }\n": types.ImportMstreamDocument,
    "\n  fragment DlnaStatusFields on DlnaStatus {\n    enabled\n    name\n    friendlyName\n    libraryIds\n    sections\n    ratingsUserId\n    addresses\n    convertsFormats\n    recordPlays\n    starTracksUserIds\n  }\n": types.DlnaStatusFieldsFragmentDoc,
    "\n  query MyDlnaStarTracks {\n    myDlnaStarTracks {\n      available\n      shown\n      name\n    }\n  }\n": types.MyDlnaStarTracksDocument,
    "\n  mutation SetMyDlnaStarTracks($shown: Boolean!) {\n    setMyDlnaStarTracks(shown: $shown) {\n      available\n      shown\n      name\n    }\n  }\n": types.SetMyDlnaStarTracksDocument,
    "\n  fragment MstreamStatusFields on MstreamStatus {\n    enabled\n    starThreshold\n    passwordSignIn\n    features\n    quickConnect\n    p2pEnabled\n    pairingCode\n  }\n": types.MstreamStatusFieldsFragmentDoc,
    "\n  query Mstream {\n    mstream {\n      ...MstreamStatusFields\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n": types.MstreamDocument,
    "\n  mutation SetMstreamSettings($input: MstreamSettingsInput!) {\n    setMstreamSettings(input: $input) {\n      ...MstreamStatusFields\n    }\n  }\n": types.SetMstreamSettingsDocument,
    "\n  mutation RotateMstreamQuickConnect {\n    rotateMstreamQuickConnect {\n      ...MstreamStatusFields\n    }\n  }\n": types.RotateMstreamQuickConnectDocument,
    "\n  query Dlna {\n    dlna {\n      ...DlnaStatusFields\n    }\n    libraries {\n      id\n      name\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n": types.DlnaDocument,
    "\n  mutation SetDlnaSettings($input: DlnaSettingsInput!) {\n    setDlnaSettings(input: $input) {\n      ...DlnaStatusFields\n    }\n  }\n": types.SetDlnaSettingsDocument,
    "\n  mutation SetDlnaRecordPlays($record: Boolean!) {\n    setDlnaRecordPlays(record: $record) {\n      ...DlnaStatusFields\n    }\n  }\n": types.SetDlnaRecordPlaysDocument,
    "\n  fragment DlnaRendererFields on DlnaRenderer {\n    id\n    name\n    manufacturer\n    model\n    address\n    manual\n  }\n": types.DlnaRendererFieldsFragmentDoc,
    "\n  query DlnaRenderers {\n    dlnaRenderers {\n      ...DlnaRendererFields\n    }\n  }\n": types.DlnaRenderersDocument,
    "\n  fragment DlnaRendererStateFields on DlnaRendererState {\n    renderer {\n      ...DlnaRendererFields\n    }\n    state\n    positionMs\n    durationMs\n    volume\n    queue\n    queueIndex\n    startedByYou\n    track {\n      id\n      title\n      artworkId\n      album {\n        title\n      }\n      artists {\n        name\n        role\n      }\n    }\n  }\n": types.DlnaRendererStateFieldsFragmentDoc,
    "\n  query DlnaRenderer($id: String!) {\n    dlnaRenderer(id: $id) {\n      ...DlnaRendererStateFields\n    }\n  }\n": types.DlnaRendererDocument,
    "\n  mutation AddDlnaRenderer($url: String!) {\n    addDlnaRenderer(url: $url) {\n      ...DlnaRendererFields\n    }\n  }\n": types.AddDlnaRendererDocument,
    "\n  mutation PlayOnDlnaRenderer($input: PlayOnDlnaRendererInput!) {\n    playOnDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n": types.PlayOnDlnaRendererDocument,
    "\n  mutation ControlDlnaRenderer($input: ControlDlnaRendererInput!) {\n    controlDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n": types.ControlDlnaRendererDocument,
    "\n  mutation SetDlnaRendererVolume($rendererId: String!, $volume: Int!) {\n    setDlnaRendererVolume(rendererId: $rendererId, volume: $volume) {\n      ...DlnaRendererStateFields\n    }\n  }\n": types.SetDlnaRendererVolumeDocument,
    "\n  query DlnaAlbumSearch($search: String!) {\n    albums(search: $search, first: 8) {\n      items {\n        id\n        title\n        artist {\n          name\n        }\n      }\n    }\n  }\n": types.DlnaAlbumSearchDocument,
    "\n  query DlnaAlbumTracks($albumId: ID!) {\n    tracks(albumId: $albumId) {\n      items {\n        id\n      }\n    }\n  }\n": types.DlnaAlbumTracksDocument,
    "\n  fragment P2PStatusFields on P2PStatus {\n    enabled\n    available\n    running\n    errorCode\n    nodeId\n    name\n    customName\n    relay\n    relayUrl\n    homeRelay\n    relayConnected\n    bandwidthKbps\n    maxStreams\n    connectedPeers\n    activeStreams\n    currentBytesPerSecond\n    peakBytesPerSecond\n  }\n": types.P2PStatusFieldsFragmentDoc,
    "\n  fragment NetworkPeerFields on NetworkPeer {\n    id\n    kind\n    source\n    name\n    nodeId\n    userId\n    userName\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    libraryIds\n    createdAt\n    expiresAt\n    revokedAt\n    lastSeenAt\n    online\n    activeStreams\n    bytesSent\n    bytesReceived\n    currentBytesPerSecond\n    averageBytesPerSecond\n    peakBytesPerSecond\n    streams\n  }\n": types.NetworkPeerFieldsFragmentDoc,
    "\n  fragment ReceivedShareFields on ReceivedShare {\n    id\n    name\n    nodeId\n    libraryId\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    active\n    online\n    createdAt\n    lastContactAt\n    copy {\n      status\n      total\n      copied\n      skipped\n      errorCode\n    }\n    sharePlays\n  }\n": types.ReceivedShareFieldsFragmentDoc,
    "\n  query P2PActivityLog($input: P2PActivityQuery!) {\n    p2pActivityLog(input: $input) {\n      totalCount\n      offset\n      items {\n        id\n        at\n        kind\n        peerId\n        peerName\n        detail\n      }\n    }\n  }\n": types.P2PActivityLogDocument,
    "\n  mutation RenameReceivedShare($input: RenameReceivedShareInput!) {\n    renameReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n": types.RenameReceivedShareDocument,
    "\n  fragment StreamingDefaultsFields on StreamingDefaults {\n    desktop {\n      format\n      maxBitRate\n    }\n    web {\n      format\n      maxBitRate\n    }\n    mobile {\n      format\n      maxBitRate\n    }\n  }\n": types.StreamingDefaultsFieldsFragmentDoc,
    "\n  query StreamingDefaults {\n    streamingDefaults {\n      ...StreamingDefaultsFields\n    }\n    serverInfo {\n      transcodingFormats\n    }\n  }\n": types.StreamingDefaultsDocument,
    "\n  mutation SetStreamingDefaults($input: SetStreamingDefaultsInput!) {\n    setStreamingDefaults(input: $input) {\n      ...StreamingDefaultsFields\n    }\n  }\n": types.SetStreamingDefaultsDocument,
    "\n  fragment RemoteLibrarySettingsFields on RemoteLibrarySettings {\n    cacheEnabled\n    cacheMaxBytes\n    cacheMaxAgeDays\n    transcoding\n    cacheBytes\n    cacheFiles\n  }\n": types.RemoteLibrarySettingsFieldsFragmentDoc,
    "\n  query RemoteLibrarySettings {\n    remoteLibrarySettings {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n": types.RemoteLibrarySettingsDocument,
    "\n  mutation SetRemoteLibrarySettings($input: SetRemoteLibrarySettingsInput!) {\n    setRemoteLibrarySettings(input: $input) {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n": types.SetRemoteLibrarySettingsDocument,
    "\n  mutation ClearRemoteLibraryCache {\n    clearRemoteLibraryCache {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n": types.ClearRemoteLibraryCacheDocument,
    "\n  mutation SetReceivedSharePlays($input: SetReceivedSharePlaysInput!) {\n    setReceivedSharePlays(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n": types.SetReceivedSharePlaysDocument,
    "\n  query Network {\n    p2pStatus {\n      ...P2PStatusFields\n    }\n    networkPeers {\n      ...NetworkPeerFields\n    }\n    receivedShares {\n      ...ReceivedShareFields\n    }\n    libraries {\n      id\n      name\n      sources {\n        id\n        kind\n        location\n      }\n    }\n  }\n": types.NetworkDocument,
    "\n  fragment WishFields on Wish {\n    id\n    title\n    artist\n    album\n    note\n    status\n    createdAt\n    obtainedAt\n    matchedBy\n    foundWhenAdded\n    seen\n    durationMs\n    musicBrainzRecordingId\n    sourceUrl\n    sourceService\n    artworkId\n    owner {\n      id\n      userName\n      displayName\n    }\n    targetLibraryId\n    wantsVideo\n    videoObtainedAt\n    videoSeen\n    track {\n      id\n      title\n      durationMs\n      libraryIds\n      artists {\n        name\n      }\n      album {\n        id\n        title\n      }\n      files {\n        format\n        bitRate\n        sampleRate\n        bitDepth\n      }\n    }\n  }\n": types.WishFieldsFragmentDoc,
    "\n  query UploadTargets {\n    libraries {\n      id\n      name\n      canUpload\n      personal\n    }\n    uploadSettings {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n": types.UploadTargetsDocument,
    "\n  mutation SetUploadSettings($input: SetUploadSettingsInput!) {\n    setUploadSettings(input: $input) {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n": types.SetUploadSettingsDocument,
    "\n  query WishList($scope: WishListScope) {\n    wishList(scope: $scope) {\n      wanted\n      unseen\n      items {\n        ...WishFields\n      }\n    }\n  }\n": types.WishListDocument,
    "\n  mutation AddWish($input: WishInput!) {\n    addWish(input: $input) {\n      ...WishFields\n    }\n  }\n": types.AddWishDocument,
    "\n  mutation ResolveWishLink($input: ResolveWishLinkInput!) {\n    resolveWishLink(input: $input) {\n      service\n      url\n      title\n      artist\n      album\n      durationMs\n      musicBrainzRecordingId\n      artworkId\n    }\n  }\n": types.ResolveWishLinkDocument,
    "\n  mutation RemoveWish($id: ID!) {\n    removeWish(id: $id)\n  }\n": types.RemoveWishDocument,
    "\n  mutation MarkWishesSeen {\n    markWishesSeen\n  }\n": types.MarkWishesSeenDocument,
    "\n  subscription WishObtained {\n    wishObtained {\n      wishId\n      title\n      artist\n      trackId\n    }\n  }\n": types.WishObtainedDocument,
    "\n  query MyDevices {\n    networkPeers(kind: DEVICE) {\n      ...NetworkPeerFields\n    }\n  }\n": types.MyDevicesDocument,
    "\n  mutation SetP2PSettings($input: P2PSettingsInput!) {\n    setP2pSettings(input: $input) {\n      ...P2PStatusFields\n    }\n  }\n": types.SetP2PSettingsDocument,
    "\n  mutation CreateDeviceInvitation($input: CreateDeviceInvitationInput!) {\n    createDeviceInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n": types.CreateDeviceInvitationDocument,
    "\n  mutation CreateShareInvitation($input: CreateShareInvitationInput!) {\n    createShareInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n": types.CreateShareInvitationDocument,
    "\n  mutation UpdateNetworkPeer($input: UpdateNetworkPeerInput!) {\n    updateNetworkPeer(input: $input) {\n      ...NetworkPeerFields\n    }\n  }\n": types.UpdateNetworkPeerDocument,
    "\n  mutation RevokeNetworkPeer($id: ID!) {\n    revokeNetworkPeer(id: $id) {\n      ...NetworkPeerFields\n    }\n  }\n": types.RevokeNetworkPeerDocument,
    "\n  mutation AcceptShare($link: String!) {\n    acceptShare(link: $link) {\n      ...ReceivedShareFields\n    }\n  }\n": types.AcceptShareDocument,
    "\n  mutation CopyReceivedShare($input: CopyReceivedShareInput!) {\n    copyReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n": types.CopyReceivedShareDocument,
    "\n  fragment DatabaseStatusFields on DatabaseStatus {\n    provider\n    lockedByEnvironment\n    location\n    sizeBytes\n    migration {\n      phase\n      tables {\n        name\n        rows\n        copied\n      }\n      rows\n      copied\n      errorCode\n      startedAt\n      finishedAt\n    }\n    previousSqlite {\n      path\n      sizeBytes\n      exists\n      migratedAt\n    }\n  }\n": types.DatabaseStatusFieldsFragmentDoc,
    "\n  query Database {\n    database {\n      ...DatabaseStatusFields\n    }\n  }\n": types.DatabaseDocument,
    "\n  mutation TestPostgresConnection($connectionString: String!) {\n    testPostgresConnection(connectionString: $connectionString) {\n      success\n      error\n    }\n  }\n": types.TestPostgresConnectionDocument,
    "\n  mutation MigrateToPostgres($connectionString: String!) {\n    migrateToPostgres(connectionString: $connectionString) {\n      ...DatabaseStatusFields\n    }\n  }\n": types.MigrateToPostgresDocument,
    "\n  fragment UltimateCloudStatusFields on UltimateCloudStatus {\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      usedBytes\n      limitBytes\n      readOnly\n      renewsAt\n      checkedAt\n    }\n    tier\n    capabilities\n    errorCode\n    libraries {\n      libraryId\n      name\n      collection\n    }\n    plus {\n      installed\n      available\n      extensionId\n    }\n    enabled\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n": types.UltimateCloudStatusFieldsFragmentDoc,
    "\n  mutation SetUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setUltimateCloudServices(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n": types.SetUltimateCloudServicesDocument,
    "\n  query UltimateCloudAccounts {\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n      }\n    }\n  }\n": types.UltimateCloudAccountsDocument,
    "\n  fragment MyUltimateCloudStatusFields on MyUltimateCloudStatus {\n    enabled\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      readOnly\n      checkedAt\n    }\n    tier\n    errorCode\n    libraryId\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n": types.MyUltimateCloudStatusFieldsFragmentDoc,
    "\n  query MyUltimateCloud {\n    myUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": types.MyUltimateCloudDocument,
    "\n  mutation StartMyUltimateCloudLink($input: StartMyUltimateCloudLinkInput!) {\n    startMyUltimateCloudLink(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": types.StartMyUltimateCloudLinkDocument,
    "\n  mutation CancelMyUltimateCloudLink {\n    cancelMyUltimateCloudLink {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": types.CancelMyUltimateCloudLinkDocument,
    "\n  mutation UnlinkMyUltimateCloud {\n    unlinkMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": types.UnlinkMyUltimateCloudDocument,
    "\n  mutation RefreshMyUltimateCloud {\n    refreshMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": types.RefreshMyUltimateCloudDocument,
    "\n  mutation SetMyUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setMyUltimateCloudServices(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n": types.SetMyUltimateCloudServicesDocument,
    "\n  query MyUltimateCloudMetrics {\n    myUltimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n    }\n  }\n": types.MyUltimateCloudMetricsDocument,
    "\n  query UltimateCloudMetrics {\n    ultimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongThisMonth {\n        title\n        artist\n        playCount\n      }\n      topSongThisYear {\n        title\n        artist\n        playCount\n      }\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistThisMonth {\n        artist\n        playCount\n      }\n      topArtistThisYear {\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n      topAlbumThisMonth {\n        title\n        artist\n        playCount\n      }\n      topAlbumThisYear {\n        title\n        artist\n        playCount\n      }\n      topAlbumAllTime {\n        title\n        artist\n        playCount\n      }\n      topGenreThisMonth {\n        genre\n        playCount\n      }\n      topGenreThisYear {\n        genre\n        playCount\n      }\n      topGenreAllTime {\n        genre\n        playCount\n      }\n      topDecade {\n        decadeStart\n        decadeEnd\n        playCount\n      }\n    }\n  }\n": types.UltimateCloudMetricsDocument,
    "\n  query UltimateCloud {\n    ultimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n": types.UltimateCloudDocument,
    "\n  mutation StartUltimateCloudLink {\n    startUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n": types.StartUltimateCloudLinkDocument,
    "\n  mutation CancelUltimateCloudLink {\n    cancelUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n": types.CancelUltimateCloudLinkDocument,
    "\n  mutation UnlinkUltimateCloud {\n    unlinkUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n": types.UnlinkUltimateCloudDocument,
    "\n  mutation AddUltimateCloudLibrary($input: AddUltimateCloudLibraryInput!) {\n    addUltimateCloudLibrary(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n": types.AddUltimateCloudLibraryDocument,
    "\n  fragment CloudSyncStateFields on LibraryCloudSyncState {\n    libraryId\n    mode\n    accountUserId\n    downloadSourceId\n    lastRunAt\n    requested\n    running {\n      phase\n      done\n      total\n    }\n    matched\n    uploaded\n    downloaded\n    localOnly\n    failed\n    errorCode\n    failures {\n      title\n      path\n      reason\n    }\n    includeVideos\n  }\n": types.CloudSyncStateFieldsFragmentDoc,
    "\n  query CloudSyncs {\n    cloudSyncs {\n      ...CloudSyncStateFields\n    }\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    serverInfo {\n      capabilities\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n        videos\n      }\n    }\n  }\n": types.CloudSyncsDocument,
    "\n  mutation SetLibraryCloudSync($libraryId: ID!, $input: SetLibraryCloudSyncInput!) {\n    setLibraryCloudSync(libraryId: $libraryId, input: $input) {\n      ...CloudSyncStateFields\n    }\n  }\n": types.SetLibraryCloudSyncDocument,
    "\n  mutation SyncLibraryWithCloud($libraryId: ID!) {\n    syncLibraryWithCloud(libraryId: $libraryId) {\n      ...CloudSyncStateFields\n    }\n  }\n": types.SyncLibraryWithCloudDocument,
    "\n  mutation TestS3Connection($input: S3ConnectionInput!) {\n    testS3Connection(input: $input) {\n      success\n      errorCode\n      audioFiles\n      truncated\n    }\n  }\n": types.TestS3ConnectionDocument,
    "\n  query S3LibraryAvailability {\n    s3LibraryAvailability {\n      canCreate\n      errorCode\n    }\n  }\n": types.S3LibraryAvailabilityDocument,
    "\n  query BackupProviders($language: String) {\n    backupProviders(language: $language) {\n      id\n      name\n    }\n  }\n": types.BackupProvidersDocument,
    "\n  mutation CreateS3Library($input: CreateS3LibraryInput!) {\n    createS3Library(input: $input) {\n      id\n    }\n  }\n": types.CreateS3LibraryDocument,
    "\n  mutation RefreshUltimateCloud {\n    refreshUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n": types.RefreshUltimateCloudDocument,
    "\n  mutation ResolvePreviousSqlite($input: ResolvePreviousSqliteInput!) {\n    resolvePreviousSqlite(input: $input) {\n      ...DatabaseStatusFields\n    }\n  }\n": types.ResolvePreviousSqliteDocument,
    "\n  fragment DatabaseRecoveryFields on DatabaseRecoveryStatus {\n    supported\n    uncleanShutdown\n    uncleanShutdownStartedAt\n    lastRepairAcknowledged\n    autoRepair\n    lastRepair {\n      at\n      trigger\n      succeeded\n      method\n      backupDirectory\n      integrityErrors\n      fixedValues\n      lostRows\n      removedOrphans\n      error\n    }\n  }\n": types.DatabaseRecoveryFieldsFragmentDoc,
    "\n  query DatabaseRecovery {\n    databaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n": types.DatabaseRecoveryDocument,
    "\n  mutation CheckDatabase {\n    checkDatabase {\n      ok\n      readable\n      integrityErrors\n      invalidValues {\n        table\n        column\n        kind\n        rows\n      }\n    }\n  }\n": types.CheckDatabaseDocument,
    "\n  mutation RequestDatabaseRepair {\n    requestDatabaseRepair {\n      restartRequired\n    }\n  }\n": types.RequestDatabaseRepairDocument,
    "\n  mutation AcknowledgeDatabaseRecovery {\n    acknowledgeDatabaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n": types.AcknowledgeDatabaseRecoveryDocument,
    "\n  fragment BackupJobFields on BackupJob {\n    id\n    backupId\n    backupName\n    status\n    trigger\n    snapshot\n    requestedAt\n    startedAt\n    finishedAt\n    files\n    copied\n    unchanged\n    versioned\n    skipped\n    failed\n    bytes\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n": types.BackupJobFieldsFragmentDoc,
    "\n  fragment BackupDestinationFields on BackupDestinationInfo {\n    id\n    name\n    kind\n    location\n    backups\n    createdAt\n  }\n": types.BackupDestinationFieldsFragmentDoc,
    "\n  fragment BackupFields on BackupDefinition {\n    id\n    name\n    destination {\n      id\n      name\n      kind\n    }\n    scope\n    items {\n      id\n      name\n    }\n    includeUserData\n    includeServer\n    schedule\n    intervalHours\n    timeOfDay\n    dayOfWeek\n    timeZone\n    retentionDays\n    enabled\n    folder\n    createdAt\n    nextRunAt\n    lastRun {\n      ...BackupJobFields\n    }\n  }\n": types.BackupFieldsFragmentDoc,
    "\n  fragment RestoreJobFields on RestoreJobInfo {\n    id\n    backupName\n    snapshot\n    status\n    files\n    userData\n    filesTotal\n    restored\n    identical\n    renamed\n    filesFailed\n    ratings\n    playCounts\n    plays\n    playlists\n    unmatched\n    requestedAt\n    finishedAt\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n": types.RestoreJobFieldsFragmentDoc,
    "\n  fragment BackupGuestFields on BackupGuest {\n    peerId\n    name\n    folder\n    usedBytes\n    quotaBytes\n    revoked\n    lastSeenAt\n  }\n": types.BackupGuestFieldsFragmentDoc,
    "\n  query BackupsPage {\n    backupDestinations {\n      ...BackupDestinationFields\n    }\n    backups {\n      ...BackupFields\n    }\n    restoreJobs {\n      ...RestoreJobFields\n    }\n    backupGuests {\n      ...BackupGuestFields\n    }\n    serverInfo {\n      capabilities\n    }\n  }\n": types.BackupsPageDocument,
    "\n  query BackupsOverview {\n    backups {\n      id\n      name\n      enabled\n      schedule\n      nextRunAt\n      lastRun {\n        id\n        status\n        finishedAt\n        requestedAt\n      }\n    }\n  }\n": types.BackupsOverviewDocument,
    "\n  query BackupOptions {\n    libraries {\n      id\n      name\n      disabled\n      personal\n      sources {\n        id\n        kind\n        location\n      }\n    }\n    playlists {\n      id\n      name\n      trackCount\n      owner {\n        id\n        name\n      }\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n  }\n": types.BackupOptionsDocument,
    "\n  query BackupAlbumSearch($search: String!) {\n    albums(search: $search, first: 20) {\n      items {\n        id\n        title\n        year\n        artist {\n          name\n        }\n      }\n    }\n  }\n": types.BackupAlbumSearchDocument,
    "\n  query BackupRuns($backupId: ID!) {\n    backupRuns(backupId: $backupId) {\n      ...BackupJobFields\n    }\n  }\n": types.BackupRunsDocument,
    "\n  subscription BackupJobUpdated {\n    backupJobUpdated {\n      ...BackupJobFields\n    }\n  }\n": types.BackupJobUpdatedDocument,
    "\n  subscription RestoreJobUpdated {\n    restoreJobUpdated {\n      ...RestoreJobFields\n    }\n  }\n": types.RestoreJobUpdatedDocument,
    "\n  mutation CreateBackupDestination($input: CreateBackupDestinationInput!) {\n    createBackupDestination(input: $input) {\n      ...BackupDestinationFields\n    }\n  }\n": types.CreateBackupDestinationDocument,
    "\n  mutation TestBackupDestination($id: ID!) {\n    testBackupDestination(id: $id) {\n      success\n      errorCode\n    }\n  }\n": types.TestBackupDestinationDocument,
    "\n  mutation DeleteBackupDestination($id: ID!) {\n    deleteBackupDestination(id: $id)\n  }\n": types.DeleteBackupDestinationDocument,
    "\n  mutation CreateBackup($input: CreateBackupInput!) {\n    createBackup(input: $input) {\n      ...BackupFields\n    }\n  }\n": types.CreateBackupDocument,
    "\n  mutation UpdateBackup($id: ID!, $input: UpdateBackupInput!) {\n    updateBackup(id: $id, input: $input) {\n      ...BackupFields\n    }\n  }\n": types.UpdateBackupDocument,
    "\n  mutation DeleteBackup($id: ID!) {\n    deleteBackup(id: $id)\n  }\n": types.DeleteBackupDocument,
    "\n  mutation RunBackup($id: ID!) {\n    runBackup(id: $id) {\n      ...BackupJobFields\n    }\n  }\n": types.RunBackupDocument,
    "\n  mutation CancelBackupRun($id: ID!) {\n    cancelBackupRun(id: $id) {\n      ...BackupJobFields\n    }\n  }\n": types.CancelBackupRunDocument,
    "\n  mutation CreateBackupInvitation($input: CreateBackupInvitationInput!) {\n    createBackupInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n": types.CreateBackupInvitationDocument,
    "\n  query StoredBackups($destinationId: ID!) {\n    storedBackups(destinationId: $destinationId) {\n      folder\n      id\n      name\n      scope\n      machine\n      arcanistVersion\n      updatedAt\n      snapshots {\n        name\n        createdAt\n        files\n        bytes\n        userData\n        server\n      }\n      libraries {\n        folder\n        name\n        sourceId\n      }\n    }\n  }\n": types.StoredBackupsDocument,
    "\n  query BackupSnapshotContents($destinationId: ID!, $folder: String!, $snapshot: String!) {\n    backupSnapshotContents(destinationId: $destinationId, folder: $folder, snapshot: $snapshot) {\n      libraries {\n        folder\n        name\n        files\n        bytes\n      }\n      albums {\n        id\n        title\n        artist\n        year\n        paths\n      }\n      playlists {\n        owner\n        name\n        tracks\n        paths\n      }\n      users {\n        userName\n        displayName\n        ratings\n        plays\n        playlists\n        userId\n      }\n    }\n  }\n": types.BackupSnapshotContentsDocument,
    "\n  mutation StartRestore($input: StartRestoreInput!) {\n    startRestore(input: $input) {\n      ...RestoreJobFields\n    }\n  }\n": types.StartRestoreDocument,
    "\n  mutation CancelRestore($id: ID!) {\n    cancelRestore(id: $id) {\n      ...RestoreJobFields\n    }\n  }\n": types.CancelRestoreDocument,
    "\n  fragment ServerAudioStatusFields on ServerAudioStatus {\n    enabled\n    available\n    unavailableReason\n    devices {\n      id\n      name\n      isDefault\n      sampleRate\n      channels\n    }\n    deviceId\n    device\n    deviceError\n    name\n    customName\n    volume\n    muted\n    connectAccounts\n  }\n": types.ServerAudioStatusFieldsFragmentDoc,
    "\n  query ServerAudio {\n    serverAudio {\n      ...ServerAudioStatusFields\n    }\n  }\n": types.ServerAudioDocument,
    "\n  mutation SetServerAudioSettings($input: ServerAudioSettingsInput!) {\n    setServerAudioSettings(input: $input) {\n      ...ServerAudioStatusFields\n    }\n  }\n": types.SetServerAudioSettingsDocument,
    "\n  mutation TestServerAudio {\n    testServerAudio\n  }\n": types.TestServerAudioDocument,
    "\n  query StorageUsage($refresh: Boolean!) {\n    storageUsage(refresh: $refresh) {\n      dataDirectory\n      arcanistBytes\n      musicBytes\n      measuredAt\n      parts {\n        kind\n        bytes\n      }\n      disk {\n        totalBytes\n        freeBytes\n      }\n      database {\n        provider\n        version\n        sizeBytes\n        tables {\n          name\n          rows\n        }\n      }\n      catalog {\n        libraries\n        tracks\n        albums\n        artists\n        files\n        missingFiles\n        playlists\n        users\n        plays\n        ratings\n      }\n      libraries {\n        id\n        name\n        kind\n        files\n        bytes\n      }\n    }\n  }\n": types.StorageUsageDocument,
    "\n  fragment AiStatusFields on AiStatus {\n    enabled\n    activity\n    songsPerMinute\n    lastAnalyzedAt\n    error\n    maxThreads\n    progress {\n      analysisVersion\n      analyzed\n      pending\n      failed\n    }\n    settings {\n      threads\n      pauseWhileScanning\n      pauseWhileStreaming\n      onDemandSources\n      shareServerStats\n    }\n  }\n": types.AiStatusFieldsFragmentDoc,
    "\n  query AiStatus {\n    aiStatus {\n      ...AiStatusFields\n    }\n  }\n": types.AiStatusDocument,
    "\n  mutation SetAiSettings($input: SetAiSettingsInput!) {\n    setAiSettings(input: $input) {\n      ...AiStatusFields\n    }\n  }\n": types.SetAiSettingsDocument,
    "\n  mutation ReanalyzeTracks {\n    reanalyzeTracks {\n      ...AiStatusFields\n    }\n  }\n": types.ReanalyzeTracksDocument,
    "\n  query AiTrackSearch($search: String!) {\n    tracks(search: $search, first: 8) {\n      items {\n        id\n        title\n        durationMs\n        artists {\n          name\n          role\n        }\n        album {\n          title\n        }\n      }\n    }\n  }\n": types.AiTrackSearchDocument,
    "\n  fragment TrackAnalysisFields on TrackAnalysisResult {\n    trackId\n    status\n    stale\n    position\n    errorCode\n    analysisVersion\n    analyzedAt\n    durationSeconds\n    musicStart\n    musicEnd\n    tempo {\n      bpm\n      confidence\n      stable\n      beatsPerBar\n      firstBeat\n      firstDownbeat\n      beats\n      downbeats\n    }\n    loudness {\n      integratedLufs\n      range\n      truePeakDb\n    }\n    key {\n      tonic\n      mode\n      camelot\n      confidence\n    }\n    energy {\n      stepSeconds\n      values\n    }\n    vocals {\n      stepSeconds\n      presence\n    }\n    silences {\n      start\n      end\n      kind\n    }\n    fades {\n      fadeInEnd\n      fadeOutStart\n    }\n    sections {\n      start\n      end\n      label\n      name\n      energy\n      trend\n      occurrence\n    }\n    highlight {\n      start\n      end\n      confidence\n    }\n    mixPoints {\n      introEnd\n      outroStart\n      mixIn\n      mixOut\n    }\n    scratchCues {\n      t\n      duration\n      kind\n      isolation\n      strength\n    }\n  }\n": types.TrackAnalysisFieldsFragmentDoc,
    "\n  query TrackAnalysis($trackId: ID!) {\n    trackAnalysis(\n      trackId: $trackId\n      include: \"beats,energy,vocals,sections,silences,cues,loudness,key\"\n    ) {\n      ...TrackAnalysisFields\n    }\n  }\n": types.TrackAnalysisDocument,
    "\n  mutation PrioritizeTrackAnalysis($trackId: ID!) {\n    prioritizeTrackAnalysis(trackId: $trackId) {\n      ...TrackAnalysisFields\n    }\n  }\n": types.PrioritizeTrackAnalysisDocument,
    "\n  query UploadLog($input: UploadLogInput) {\n    uploads(input: $input) {\n      totalCount\n      active\n      nextCursor\n      items {\n        id\n        origin\n        source\n        status\n        name\n        size\n        libraryId\n        libraryName\n        userId\n        userName\n        path\n        errorCode\n        createdAt\n        updatedAt\n        track {\n          id\n          title\n          artists {\n            name\n          }\n        }\n      }\n    }\n  }\n": types.UploadLogDocument,
    "\n  query UploadLibraries {\n    libraries {\n      id\n      name\n      canUpload\n      virtual\n    }\n  }\n": types.UploadLibrariesDocument,
    "\n  fragment OpenSourceModeFields on OpenSourceMode {\n    enabled\n    setByEnvironment\n    edition\n    components {\n      kind\n      id\n      name\n      license\n      active\n    }\n  }\n": types.OpenSourceModeFieldsFragmentDoc,
    "\n  query OpenSourceMode {\n    openSourceMode {\n      ...OpenSourceModeFields\n    }\n  }\n": types.OpenSourceModeDocument,
    "\n  mutation SetOpenSourceMode($input: SetOpenSourceModeInput!) {\n    setOpenSourceMode(input: $input) {\n      ...OpenSourceModeFields\n    }\n  }\n": types.SetOpenSourceModeDocument,
    "\n  fragment MigrationCodeInfoFields on MigrationCodeInfo {\n    id\n    createdAt\n    expiresAt\n    revokedAt\n    lastUsedAt\n    lastUsedBy\n    active\n  }\n": types.MigrationCodeInfoFieldsFragmentDoc,
    "\n  query MigrationCodes {\n    migrationCodes {\n      ...MigrationCodeInfoFields\n    }\n  }\n": types.MigrationCodesDocument,
    "\n  mutation CreateMigrationCode {\n    createMigrationCode {\n      id\n      code\n      expiresAt\n      addresses\n      p2PLink\n    }\n  }\n": types.CreateMigrationCodeDocument,
    "\n  mutation RevokeMigrationCode($id: ID!) {\n    revokeMigrationCode(id: $id)\n  }\n": types.RevokeMigrationCodeDocument,
    "\n  query ArcanistServers {\n    arcanistServers {\n      name\n      url\n      nodeId\n      via\n    }\n  }\n": types.ArcanistServersDocument,
    "\n  fragment ArcanistSourceAnalysisFields on ArcanistSourceAnalysis {\n    serverName\n    version\n    viaP2P\n    libraries {\n      id\n      name\n      visibleToAll\n      files\n      bytes\n      tracks\n      sameName\n    }\n    users {\n      id\n      userName\n      displayName\n      role\n      isDisabled\n      hasPassword\n      secondFactor\n      exists\n    }\n    extensions {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    players {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    defaultPlayer\n  }\n": types.ArcanistSourceAnalysisFieldsFragmentDoc,
    "\n  query AnalyzeArcanistServer($input: ArcanistSourceInput!) {\n    analyzeArcanistServer(input: $input) {\n      ...ArcanistSourceAnalysisFields\n    }\n  }\n": types.AnalyzeArcanistServerDocument,
    "\n  fragment ArcanistImportJobFields on ArcanistImportJob {\n    id\n    sourceName\n    sourceVersion\n    status\n    createdAt\n    finishedAt\n    errorCode\n    libraries\n    usersCreated\n    usersMapped\n    librariesCreated\n    settingsApplied\n    extensionsInstalled\n    playersInstalled\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    bytesTotal\n    copiedBytes\n    ratings\n    playCounts\n    plays\n    playlists\n    wishes\n    unmatched\n    canRetry\n    failures {\n      path\n      reason\n    }\n  }\n": types.ArcanistImportJobFieldsFragmentDoc,
    "\n  query ArcanistImports {\n    arcanistImports {\n      ...ArcanistImportJobFields\n    }\n  }\n": types.ArcanistImportsDocument,
    "\n  mutation StartArcanistImport($input: StartArcanistImportInput!) {\n    startArcanistImport(input: $input) {\n      ...ArcanistImportJobFields\n    }\n  }\n": types.StartArcanistImportDocument,
    "\n  mutation CancelArcanistImport($id: ID!) {\n    cancelArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n": types.CancelArcanistImportDocument,
    "\n  mutation RetryArcanistImport($id: ID!) {\n    retryArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n": types.RetryArcanistImportDocument,
    "\n  mutation DeleteArcanistImport($id: ID!) {\n    deleteArcanistImport(id: $id)\n  }\n": types.DeleteArcanistImportDocument,
    "\n  query LyricsTiming {\n    lyricsTiming {\n      withLyrics\n      timed\n      aligned\n      untimed\n      waiting\n      extensionId\n      extension\n    }\n  }\n": types.LyricsTimingDocument,
    "\n  fragment VideoClipFields on VideoClip {\n    id\n    title\n    artist\n    durationMs\n    width\n    height\n    isLive\n    artworkId\n    libraryId\n    path\n    trackId\n    recordingId\n    linkMethod\n    linkLocked\n    sync\n    syncMethod\n    manualOffsetMs\n    coverage\n    audioMode\n    streamUrl\n    trackAudioUrl\n    videoAudioUrl\n    hlsUrl\n    versions {\n      name\n      height\n      width\n      bitRate\n      codec\n      prepared\n    }\n    addedAt\n    canManage\n    song {\n      id\n      title\n      artist\n      albumId\n      album\n      year\n      artworkId\n      durationMs\n    }\n  }\n": types.VideoClipFieldsFragmentDoc,
    "\n  query MusicVideos($input: MusicVideosInput) {\n    musicVideos(input: $input) {\n      items {\n        ...VideoClipFields\n      }\n      nextCursor\n      totalCount\n    }\n  }\n": types.MusicVideosDocument,
    "\n  query MusicVideoSyncOverview($libraryId: ID) {\n    musicVideoSyncOverview(libraryId: $libraryId) {\n      available\n      extensionName\n      failing\n      paused\n      total\n      synced\n      manual\n      syncing\n      unsynced\n      notSyncable\n      progress\n      problems\n    }\n    musicVideoSyncQueue(libraryId: $libraryId) {\n      current {\n        videoId\n        title\n        artist\n        stage\n        progress\n        startedAt\n        idleSeconds\n      }\n      problems {\n        videoId\n        title\n        artist\n        problem\n        message\n        attempts\n        failedAt\n        retryAt\n      }\n    }\n  }\n": types.MusicVideoSyncOverviewDocument,
    "\n  mutation RetryMusicVideoSync($videoId: ID) {\n    retryMusicVideoSync(videoId: $videoId)\n  }\n": types.RetryMusicVideoSyncDocument,
    "\n  mutation SkipMusicVideoSync($id: ID!) {\n    skipMusicVideoSync(id: $id)\n  }\n": types.SkipMusicVideoSyncDocument,
    "\n  query MusicVideoLyrics($id: ID!) {\n    musicVideoLyrics(id: $id) {\n      sync\n      pending\n      lines {\n        startMs\n        endMs\n        text\n      }\n    }\n  }\n": types.MusicVideoLyricsDocument,
    "\n  query MyCloudVideoSupport {\n    serverInfo {\n      features\n    }\n  }\n": types.MyCloudVideoSupportDocument,
    "\n  mutation UploadVideosToMyCloud($input: UploadVideosToMyCloudInput!) {\n    uploadVideosToMyCloud(input: $input) {\n      id\n      videoId\n      status\n      errorCode\n    }\n  }\n": types.UploadVideosToMyCloudDocument,
    "\n  query MyCloudVideoUploads {\n    myUploads(first: 50) {\n      items {\n        id\n        videoId\n        status\n        errorCode\n      }\n    }\n  }\n": types.MyCloudVideoUploadsDocument,
    "\n  query MusicVideo($id: ID!) {\n    musicVideo(id: $id) {\n      ...VideoClipFields\n      segments {\n        videoStartMs\n        videoEndMs\n        source\n        trackStartMs\n        rate\n        similarity\n      }\n    }\n  }\n": types.MusicVideoDocument,
    "\n  mutation LinkMusicVideo($id: ID!, $trackId: ID) {\n    linkMusicVideo(id: $id, trackId: $trackId) {\n      id\n    }\n  }\n": types.LinkMusicVideoDocument,
    "\n  mutation UnlockMusicVideo($id: ID!) {\n    unlockMusicVideo(id: $id) {\n      id\n    }\n  }\n": types.UnlockMusicVideoDocument,
    "\n  mutation SetMusicVideoLive($id: ID!, $live: Boolean!) {\n    setMusicVideoLive(id: $id, live: $live) {\n      id\n    }\n  }\n": types.SetMusicVideoLiveDocument,
    "\n  mutation RealignMusicVideo($id: ID!) {\n    realignMusicVideo(id: $id) {\n      id\n    }\n  }\n": types.RealignMusicVideoDocument,
    "\n  mutation SetMusicVideoSyncOffset($id: ID!, $offsetMs: Int) {\n    setMusicVideoSyncOffset(id: $id, offsetMs: $offsetMs) {\n      id\n    }\n  }\n": types.SetMusicVideoSyncOffsetDocument,
    "\n  query VideoSongStream($id: ID!) {\n    track(id: $id) {\n      id\n      streamUrl\n    }\n  }\n": types.VideoSongStreamDocument,
    "\n  mutation DeleteMusicVideo($id: ID!) {\n    deleteMusicVideo(id: $id)\n  }\n": types.DeleteMusicVideoDocument,
    "\n  query VideoSettings {\n    videoSettings {\n      defaultAudio\n      cacheMaxBytes\n      cacheMaxAgeDays\n      prepareLibraryIds\n      prepareHeights\n      prepareWhenPlayed\n      cacheBytes\n      preparedBytes\n      videos\n      linked\n      aligned\n      pending\n      syncAvailable\n    }\n  }\n": types.VideoSettingsDocument,
    "\n  mutation SetVideoSettings($input: VideoSettingsInput!) {\n    setVideoSettings(input: $input) {\n      defaultAudio\n    }\n  }\n": types.SetVideoSettingsDocument,
    "\n  query MyVideoSettings {\n    myVideoSettings {\n      audio\n      serverDefault\n      effective\n    }\n  }\n": types.MyVideoSettingsDocument,
    "\n  mutation SetMyVideoSettings($audio: VideoAudioMode) {\n    setMyVideoSettings(audio: $audio) {\n      audio\n      serverDefault\n      effective\n    }\n  }\n": types.SetMyVideoSettingsDocument,
    "\n  query LyricsDrafts($offset: Int, $first: Int) {\n    lyricsDrafts(offset: $offset, first: $first) {\n      totalCount\n      items {\n        trackId\n        title\n        artist\n        album\n        artworkId\n        durationMs\n        lines\n        uncertain\n        language\n        createdAt\n        updatedAt\n        editedBy\n      }\n    }\n  }\n": types.LyricsDraftsDocument,
    "\n  query LyricsReview($trackId: ID!) {\n    track(id: $trackId) {\n      id\n      title\n      durationMs\n      streamUrl\n      artworkId\n      artists {\n        name\n        role\n      }\n      album {\n        title\n      }\n    }\n    lyricsTranscription(trackId: $trackId) {\n      ...LyricsTranscriptionFields\n    }\n  }\n": types.LyricsReviewDocument,
    "\n  fragment LyricsTranscriptionFields on LyricsTranscriptionStatus {\n    trackId\n    state\n    reason\n    canRequest\n    canReview\n    draft {\n      language\n      model\n      createdAt\n      updatedAt\n      editedBy\n      lines {\n        timeMs\n        text\n        confidence\n      }\n    }\n  }\n": types.LyricsTranscriptionFieldsFragmentDoc,
    "\n  mutation SaveLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]!) {\n    saveLyricsDraft(trackId: $trackId, lines: $lines) {\n      ...LyricsTranscriptionFields\n    }\n  }\n": types.SaveLyricsDraftDocument,
    "\n  mutation AcceptLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]) {\n    acceptLyricsDraft(trackId: $trackId, lines: $lines) {\n      trackId\n      source\n    }\n  }\n": types.AcceptLyricsDraftDocument,
    "\n  mutation DiscardLyricsDraft($trackId: ID!, $again: Boolean) {\n    discardLyricsDraft(trackId: $trackId, again: $again) {\n      ...LyricsTranscriptionFields\n    }\n  }\n": types.DiscardLyricsDraftDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ScanJobFields on ScanJob {\n    id\n    libraryId\n    kind\n    status\n    requestedAt\n    startedAt\n    finishedAt\n    filesSeen\n    filesAdded\n    filesUpdated\n    filesMissing\n    errors\n    errorCode\n    progress {\n      phase\n      filesFound\n      filesToRead\n      filesRead\n    }\n  }\n"): (typeof documents)["\n  fragment ScanJobFields on ScanJob {\n    id\n    libraryId\n    kind\n    status\n    requestedAt\n    startedAt\n    finishedAt\n    filesSeen\n    filesAdded\n    filesUpdated\n    filesMissing\n    errors\n    errorCode\n    progress {\n      phase\n      filesFound\n      filesToRead\n      filesRead\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ServerInfo {\n    serverInfo {\n      name\n      version\n      apiVersion\n      sourceUrl\n    }\n  }\n"): (typeof documents)["\n  query ServerInfo {\n    serverInfo {\n      name\n      version\n      apiVersion\n      sourceUrl\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Overview {\n    libraries {\n      id\n    }\n    artists(first: 1) {\n      totalCount\n    }\n    albums(first: 1) {\n      totalCount\n    }\n    tracks(first: 1) {\n      totalCount\n    }\n  }\n"): (typeof documents)["\n  query Overview {\n    libraries {\n      id\n    }\n    artists(first: 1) {\n      totalCount\n    }\n    albums(first: 1) {\n      totalCount\n    }\n    tracks(first: 1) {\n      totalCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Libraries {\n    libraries {\n      id\n      name\n      visibleToAll\n      scanIntervalMinutes\n      watchForChanges\n      createdAt\n      lastScanAt\n      disabled\n      personal\n      sharedBy\n      managedBy\n      sources {\n        id\n        kind\n        location\n      }\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n"): (typeof documents)["\n  query Libraries {\n    libraries {\n      id\n      name\n      visibleToAll\n      scanIntervalMinutes\n      watchForChanges\n      createdAt\n      lastScanAt\n      disabled\n      personal\n      sharedBy\n      managedBy\n      sources {\n        id\n        kind\n        location\n      }\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateLibrary($input: CreateLibraryInput!) {\n    createLibrary(input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation CreateLibrary($input: CreateLibraryInput!) {\n    createLibrary(input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateLibrary($id: ID!, $input: UpdateLibraryInput!) {\n    updateLibrary(id: $id, input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateLibrary($id: ID!, $input: UpdateLibraryInput!) {\n    updateLibrary(id: $id, input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteLibrary($id: ID!) {\n    deleteLibrary(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteLibrary($id: ID!) {\n    deleteLibrary(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddLibrarySource($libraryId: ID!, $input: LibrarySourceInput!) {\n    addLibrarySource(libraryId: $libraryId, input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation AddLibrarySource($libraryId: ID!, $input: LibrarySourceInput!) {\n    addLibrarySource(libraryId: $libraryId, input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveLibrarySource($id: ID!) {\n    removeLibrarySource(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation RemoveLibrarySource($id: ID!) {\n    removeLibrarySource(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment LibrarySourceMoveFields on LibrarySourceMove {\n    sourceId\n    libraryId\n    from\n    to\n    keepOriginals\n    phase\n    filesDone\n    filesTotal\n    bytesDone\n    bytesTotal\n    startedAt\n    finishedAt\n    errorCode\n  }\n"): (typeof documents)["\n  fragment LibrarySourceMoveFields on LibrarySourceMove {\n    sourceId\n    libraryId\n    from\n    to\n    keepOriginals\n    phase\n    filesDone\n    filesTotal\n    bytesDone\n    bytesTotal\n    startedAt\n    finishedAt\n    errorCode\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LibrarySourceMoves {\n    librarySourceMoves {\n      ...LibrarySourceMoveFields\n    }\n  }\n"): (typeof documents)["\n  query LibrarySourceMoves {\n    librarySourceMoves {\n      ...LibrarySourceMoveFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MoveLibrarySource($id: ID!, $input: MoveLibrarySourceInput!) {\n    moveLibrarySource(id: $id, input: $input) {\n      ...LibrarySourceMoveFields\n    }\n  }\n"): (typeof documents)["\n  mutation MoveLibrarySource($id: ID!, $input: MoveLibrarySourceInput!) {\n    moveLibrarySource(id: $id, input: $input) {\n      ...LibrarySourceMoveFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ServerDirectories($path: String) {\n    serverDirectories(path: $path) {\n      path\n      parent\n      directories {\n        name\n        path\n        isHidden\n      }\n    }\n  }\n"): (typeof documents)["\n  query ServerDirectories($path: String) {\n    serverDirectories(path: $path) {\n      path\n      parent\n      directories {\n        name\n        path\n        isHidden\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateServerDirectory($input: CreateServerDirectoryInput!) {\n    createServerDirectory(input: $input) {\n      name\n      path\n      isHidden\n    }\n  }\n"): (typeof documents)["\n  mutation CreateServerDirectory($input: CreateServerDirectoryInput!) {\n    createServerDirectory(input: $input) {\n      name\n      path\n      isHidden\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ScanJobs($libraryId: ID, $limit: Int) {\n    scanJobs(libraryId: $libraryId, limit: $limit) {\n      ...ScanJobFields\n    }\n  }\n"): (typeof documents)["\n  query ScanJobs($libraryId: ID, $limit: Int) {\n    scanJobs(libraryId: $libraryId, limit: $limit) {\n      ...ScanJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartScan($libraryId: ID!, $full: Boolean!) {\n    startScan(libraryId: $libraryId, full: $full) {\n      ...ScanJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation StartScan($libraryId: ID!, $full: Boolean!) {\n    startScan(libraryId: $libraryId, full: $full) {\n      ...ScanJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelScan($id: ID!) {\n    cancelScan(id: $id)\n  }\n"): (typeof documents)["\n  mutation CancelScan($id: ID!) {\n    cancelScan(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription ScanJobUpdated {\n    scanJobUpdated {\n      ...ScanJobFields\n    }\n  }\n"): (typeof documents)["\n  subscription ScanJobUpdated {\n    scanJobUpdated {\n      ...ScanJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment UserFields on UserAccount {\n    id\n    userName\n    displayName\n    role\n    permissions\n    isDisabled\n    createdAt\n    lastLoginAt\n    libraryIds\n    readOnlyLibraryIds\n    hasSecondFactor\n    pendingApproval\n  }\n"): (typeof documents)["\n  fragment UserFields on UserAccount {\n    id\n    userName\n    displayName\n    role\n    permissions\n    isDisabled\n    createdAt\n    lastLoginAt\n    libraryIds\n    readOnlyLibraryIds\n    hasSecondFactor\n    pendingApproval\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Users {\n    users {\n      ...UserFields\n    }\n    libraries {\n      id\n      name\n      visibleToAll\n      personal\n    }\n  }\n"): (typeof documents)["\n  query Users {\n    users {\n      ...UserFields\n    }\n    libraries {\n      id\n      name\n      visibleToAll\n      personal\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateUser($input: CreateUserInput!) {\n    createUser(input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation CreateUser($input: CreateUserInput!) {\n    createUser(input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {\n    updateUser(id: $id, input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {\n    updateUser(id: $id, input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetUserLibraries($id: ID!, $input: SetUserLibrariesInput!) {\n    setUserLibraries(id: $id, input: $input) {\n      id\n      libraryIds\n      readOnlyLibraryIds\n    }\n  }\n"): (typeof documents)["\n  mutation SetUserLibraries($id: ID!, $input: SetUserLibrariesInput!) {\n    setUserLibraries(id: $id, input: $input) {\n      id\n      libraryIds\n      readOnlyLibraryIds\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResetUserPassword($id: ID!, $input: ResetUserPasswordInput!) {\n    resetUserPassword(id: $id, input: $input)\n  }\n"): (typeof documents)["\n  mutation ResetUserPassword($id: ID!, $input: ResetUserPasswordInput!) {\n    resetUserPassword(id: $id, input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteUser($id: ID!) {\n    deleteUser(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteUser($id: ID!) {\n    deleteUser(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ApproveUser($id: ID!, $input: ApproveUserInput) {\n    approveUser(id: $id, input: $input) {\n      ...UserFields\n    }\n  }\n"): (typeof documents)["\n  mutation ApproveUser($id: ID!, $input: ApproveUserInput) {\n    approveUser(id: $id, input: $input) {\n      ...UserFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Invitations($all: Boolean) {\n    invitations(all: $all) {\n      id\n      note\n      createdAt\n      expiresAt\n      state\n      createdBy\n      usedBy\n    }\n    sharing {\n      ...SharingFields\n    }\n  }\n"): (typeof documents)["\n  query Invitations($all: Boolean) {\n    invitations(all: $all) {\n      id\n      note\n      createdAt\n      expiresAt\n      state\n      createdBy\n      usedBy\n    }\n    sharing {\n      ...SharingFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateInvitation($input: CreateInvitationInput) {\n    createInvitation(input: $input) {\n      id\n      code\n      url\n      serverUrl\n      expiresAt\n      signupAllowed\n    }\n  }\n"): (typeof documents)["\n  mutation CreateInvitation($input: CreateInvitationInput) {\n    createInvitation(input: $input) {\n      id\n      code\n      url\n      serverUrl\n      expiresAt\n      signupAllowed\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RevokeInvitation($id: ID!) {\n    revokeInvitation(id: $id)\n  }\n"): (typeof documents)["\n  mutation RevokeInvitation($id: ID!) {\n    revokeInvitation(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MySessions {\n    mySessions {\n      id\n      deviceName\n      userAgent\n      ipAddress\n      createdAt\n      lastSeenAt\n      expiresAt\n      isCurrent\n    }\n  }\n"): (typeof documents)["\n  query MySessions {\n    mySessions {\n      id\n      deviceName\n      userAgent\n      ipAddress\n      createdAt\n      lastSeenAt\n      expiresAt\n      isCurrent\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RevokeMySession($id: ID!) {\n    revokeMySession(id: $id)\n  }\n"): (typeof documents)["\n  mutation RevokeMySession($id: ID!) {\n    revokeMySession(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ChangeMyPassword($input: ChangeMyPasswordInput!) {\n    changeMyPassword(input: $input)\n  }\n"): (typeof documents)["\n  mutation ChangeMyPassword($input: ChangeMyPasswordInput!) {\n    changeMyPassword(input: $input)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment AnalysisProgressFields on AnalysisProgress {\n    activity\n    enabled\n    pending\n    analyzed\n    needsFfmpeg\n    failed\n    filesPerMinute\n    lastAnalyzedAt\n    error\n  }\n"): (typeof documents)["\n  fragment AnalysisProgressFields on AnalysisProgress {\n    activity\n    enabled\n    pending\n    analyzed\n    needsFfmpeg\n    failed\n    filesPerMinute\n    lastAnalyzedAt\n    error\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AnalysisProgress {\n    analysisProgress {\n      ...AnalysisProgressFields\n    }\n  }\n"): (typeof documents)["\n  query AnalysisProgress {\n    analysisProgress {\n      ...AnalysisProgressFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetAnalysisEnabled($enabled: Boolean!) {\n    setAnalysisEnabled(enabled: $enabled) {\n      ...AnalysisProgressFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetAnalysisEnabled($enabled: Boolean!) {\n    setAnalysisEnabled(enabled: $enabled) {\n      ...AnalysisProgressFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription AnalysisProgressChanged {\n    analysisProgressChanged {\n      ...AnalysisProgressFields\n    }\n  }\n"): (typeof documents)["\n  subscription AnalysisProgressChanged {\n    analysisProgressChanged {\n      ...AnalysisProgressFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment FfmpegStatusFields on FfmpegStatus {\n    available\n    path\n    version\n    source\n    configuredPath\n    configuredPathWorks\n    canDownload\n    outdated\n    recommendedVersion\n    downloaded\n    features {\n      kind\n      encoder\n    }\n    download {\n      state\n      bytesReceived\n      totalBytes\n      version\n      error\n    }\n  }\n"): (typeof documents)["\n  fragment FfmpegStatusFields on FfmpegStatus {\n    available\n    path\n    version\n    source\n    configuredPath\n    configuredPathWorks\n    canDownload\n    outdated\n    recommendedVersion\n    downloaded\n    features {\n      kind\n      encoder\n    }\n    download {\n      state\n      bytesReceived\n      totalBytes\n      version\n      error\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ServerConfigurationFields on ServerConfiguration {\n    panelMode\n    requireSecondFactor\n    defaultLanguage\n    ratingMode\n    shareAnonymousStatistics\n    ffmpegPath\n    onlineServices {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    privacy {\n      noTelemetry\n      externalServices\n    }\n  }\n"): (typeof documents)["\n  fragment ServerConfigurationFields on ServerConfiguration {\n    panelMode\n    requireSecondFactor\n    defaultLanguage\n    ratingMode\n    shareAnonymousStatistics\n    ffmpegPath\n    onlineServices {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    privacy {\n      noTelemetry\n      externalServices\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Privacy {\n    privacy {\n      noTelemetry\n      externalServices\n    }\n    anonymousStatistics\n  }\n"): (typeof documents)["\n  query Privacy {\n    privacy {\n      noTelemetry\n      externalServices\n    }\n    anonymousStatistics\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetPrivacy($input: SetPrivacyInput!) {\n    setPrivacy(input: $input) {\n      noTelemetry\n      externalServices\n    }\n  }\n"): (typeof documents)["\n  mutation SetPrivacy($input: SetPrivacyInput!) {\n    setPrivacy(input: $input) {\n      noTelemetry\n      externalServices\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SetupExtras {\n    users {\n      id\n      userName\n      displayName\n      role\n    }\n    p2pStatus {\n      enabled\n      customName\n      relay\n      relayUrl\n      bandwidthKbps\n      maxStreams\n    }\n    extensions {\n      id\n      builtIn\n      enabled\n    }\n  }\n"): (typeof documents)["\n  query SetupExtras {\n    users {\n      id\n      userName\n      displayName\n      role\n    }\n    p2pStatus {\n      enabled\n      customName\n      relay\n      relayUrl\n      bandwidthKbps\n      maxStreams\n    }\n    extensions {\n      id\n      builtIn\n      enabled\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ServerConfiguration {\n    serverConfiguration {\n      ...ServerConfigurationFields\n    }\n  }\n"): (typeof documents)["\n  query ServerConfiguration {\n    serverConfiguration {\n      ...ServerConfigurationFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ReconfigureServer($input: ReconfigureServerInput!) {\n    reconfigureServer(input: $input) {\n      ...ServerConfigurationFields\n    }\n  }\n"): (typeof documents)["\n  mutation ReconfigureServer($input: ReconfigureServerInput!) {\n    reconfigureServer(input: $input) {\n      ...ServerConfigurationFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetAnonymousStatistics($enabled: Boolean!) {\n    setAnonymousStatistics(enabled: $enabled)\n  }\n"): (typeof documents)["\n  mutation SetAnonymousStatistics($enabled: Boolean!) {\n    setAnonymousStatistics(enabled: $enabled)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResetSettings {\n    resetSettings {\n      restartRequired\n    }\n  }\n"): (typeof documents)["\n  mutation ResetSettings {\n    resetSettings {\n      restartRequired\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResetUserData {\n    resetUserData {\n      restartRequired\n    }\n  }\n"): (typeof documents)["\n  mutation ResetUserData {\n    resetUserData {\n      restartRequired\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation FactoryReset($input: FactoryResetInput!) {\n    factoryReset(input: $input) {\n      restartRequired\n    }\n  }\n"): (typeof documents)["\n  mutation FactoryReset($input: FactoryResetInput!) {\n    factoryReset(input: $input) {\n      restartRequired\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Ffmpeg {\n    ffmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n"): (typeof documents)["\n  query Ffmpeg {\n    ffmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetFfmpegPath($path: String) {\n    setFfmpegPath(path: $path) {\n      ...FfmpegStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetFfmpegPath($path: String) {\n    setFfmpegPath(path: $path) {\n      ...FfmpegStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveDownloadedFfmpeg {\n    removeDownloadedFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation RemoveDownloadedFfmpeg {\n    removeDownloadedFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation InstallFfmpeg {\n    installFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation InstallFfmpeg {\n    installFfmpeg {\n      ...FfmpegStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DuplicateTrackFields on Track {\n    id\n    title\n    durationMs\n    trackNumber\n    discNumber\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n    files {\n      id\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      libraryId\n      path\n      size\n      cueTrack\n      shared\n    }\n  }\n"): (typeof documents)["\n  fragment DuplicateTrackFields on Track {\n    id\n    title\n    durationMs\n    trackNumber\n    discNumber\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n    files {\n      id\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      libraryId\n      path\n      size\n      cueTrack\n      shared\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LibraryDuplicates($input: LibraryDuplicatesInput) {\n    libraryDuplicates(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        track {\n          ...DuplicateTrackFields\n        }\n        libraries {\n          id\n          name\n          visibleToAll\n          canDelete\n          losingUsers {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query LibraryDuplicates($input: LibraryDuplicatesInput) {\n    libraryDuplicates(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        track {\n          ...DuplicateTrackFields\n        }\n        libraries {\n          id\n          name\n          visibleToAll\n          canDelete\n          losingUsers {\n            id\n            name\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTrackCopies($id: ID!, $libraryId: ID) {\n    deleteTrack(id: $id, libraryId: $libraryId)\n  }\n"): (typeof documents)["\n  mutation DeleteTrackCopies($id: ID!, $libraryId: ID) {\n    deleteTrack(id: $id, libraryId: $libraryId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DuplicateCandidates($status: DuplicateStatus, $skip: Int) {\n    duplicateCandidates(status: $status, first: 100, skip: $skip) {\n      id\n      similarity\n      status\n      detectedAt\n      shareableFileIds\n      shareBlocked\n      trackA {\n        ...DuplicateTrackFields\n      }\n      trackB {\n        ...DuplicateTrackFields\n      }\n    }\n  }\n"): (typeof documents)["\n  query DuplicateCandidates($status: DuplicateStatus, $skip: Int) {\n    duplicateCandidates(status: $status, first: 100, skip: $skip) {\n      id\n      similarity\n      status\n      detectedAt\n      shareableFileIds\n      shareBlocked\n      trackA {\n        ...DuplicateTrackFields\n      }\n      trackB {\n        ...DuplicateTrackFields\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MergeDuplicate($id: ID!, $keepTrackId: ID!) {\n    mergeDuplicate(id: $id, keepTrackId: $keepTrackId) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation MergeDuplicate($id: ID!, $keepTrackId: ID!) {\n    mergeDuplicate(id: $id, keepTrackId: $keepTrackId) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DismissDuplicate($id: ID!) {\n    dismissDuplicate(id: $id)\n  }\n"): (typeof documents)["\n  mutation DismissDuplicate($id: ID!) {\n    dismissDuplicate(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ShareDuplicateFile($id: ID!, $fileId: ID!) {\n    shareDuplicateFile(id: $id, fileId: $fileId)\n  }\n"): (typeof documents)["\n  mutation ShareDuplicateFile($id: ID!, $fileId: ID!) {\n    shareDuplicateFile(id: $id, fileId: $fileId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TrackCopies($input: LibraryDuplicatesInput) {\n    trackCopies(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        deletableFileIds\n        track {\n          ...DuplicateTrackFields\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query TrackCopies($input: LibraryDuplicatesInput) {\n    trackCopies(input: $input) {\n      totalCount\n      nextCursor\n      items {\n        deletableFileIds\n        track {\n          ...DuplicateTrackFields\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteTrackFile($fileId: ID!) {\n    deleteTrackFile(fileId: $fileId)\n  }\n"): (typeof documents)["\n  mutation DeleteTrackFile($fileId: ID!) {\n    deleteTrackFile(fileId: $fileId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RescanDuplicates {\n    rescanDuplicates\n  }\n"): (typeof documents)["\n  mutation RescanDuplicates {\n    rescanDuplicates\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment OnlineServicesFields on OnlineServicesStatus {\n    settings {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    hasAcoustIdKey\n    hasOwnAcoustIdKey\n    services {\n      service\n      enabled\n      ready\n      pending\n      found\n      notFound\n      failed\n      lastRequestAt\n      lastError\n    }\n  }\n"): (typeof documents)["\n  fragment OnlineServicesFields on OnlineServicesStatus {\n    settings {\n      musicBrainz\n      acoustId\n      coverArtArchive\n      lyrics\n    }\n    hasAcoustIdKey\n    hasOwnAcoustIdKey\n    services {\n      service\n      enabled\n      ready\n      pending\n      found\n      notFound\n      failed\n      lastRequestAt\n      lastError\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query OnlineServices {\n    onlineServices {\n      ...OnlineServicesFields\n    }\n  }\n"): (typeof documents)["\n  query OnlineServices {\n    onlineServices {\n      ...OnlineServicesFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetOnlineServices($input: SetOnlineServicesInput!) {\n    setOnlineServices(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetOnlineServices($input: SetOnlineServicesInput!) {\n    setOnlineServices(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetAcoustIdKey($input: SetAcoustIdKeyInput!) {\n    setAcoustIdKey(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetAcoustIdKey($input: SetAcoustIdKeyInput!) {\n    setAcoustIdKey(input: $input) {\n      ...OnlineServicesFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment OrganizeRunFields on OrganizeRun {\n    id\n    libraryId\n    kind\n    status\n    template\n    startedAt\n    finishedAt\n    undoneAt\n    total\n    moved\n    failed\n    errorCode\n  }\n"): (typeof documents)["\n  fragment OrganizeRunFields on OrganizeRun {\n    id\n    libraryId\n    kind\n    status\n    template\n    startedAt\n    finishedAt\n    undoneAt\n    total\n    moved\n    failed\n    errorCode\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query OrganizePreview($libraryId: ID!, $template: String) {\n    organizePreview(libraryId: $libraryId, template: $template) {\n      template\n      filesToMove\n      filesInPlace\n      otherFilesToMove\n      unavailableSourceIds\n      moves {\n        sourceId\n        from\n        to\n      }\n    }\n  }\n"): (typeof documents)["\n  query OrganizePreview($libraryId: ID!, $template: String) {\n    organizePreview(libraryId: $libraryId, template: $template) {\n      template\n      filesToMove\n      filesInPlace\n      otherFilesToMove\n      unavailableSourceIds\n      moves {\n        sourceId\n        from\n        to\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query OrganizeRuns($libraryId: ID!) {\n    organizeRuns(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n"): (typeof documents)["\n  query OrganizeRuns($libraryId: ID!) {\n    organizeRuns(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateLibraryOrganization($libraryId: ID!, $input: UpdateLibraryOrganizationInput!) {\n    updateLibraryOrganization(libraryId: $libraryId, input: $input) {\n      id\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateLibraryOrganization($libraryId: ID!, $input: UpdateLibraryOrganizationInput!) {\n    updateLibraryOrganization(libraryId: $libraryId, input: $input) {\n      id\n      organization {\n        template\n        isDefaultTemplate\n        autoOrganize\n        autoOrganizeSince\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation OrganizeLibrary($libraryId: ID!) {\n    organizeLibrary(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n"): (typeof documents)["\n  mutation OrganizeLibrary($libraryId: ID!) {\n    organizeLibrary(libraryId: $libraryId) {\n      ...OrganizeRunFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UndoOrganizeRun($id: ID!) {\n    undoOrganizeRun(id: $id) {\n      ...OrganizeRunFields\n    }\n  }\n"): (typeof documents)["\n  mutation UndoOrganizeRun($id: ID!) {\n    undoOrganizeRun(id: $id) {\n      ...OrganizeRunFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DropFolderFields on DropFolder {\n    id\n    path\n    libraryId\n    librarySourceId\n    enabled\n    duplicatePolicy\n    convertTo\n    convertBitRate\n    convertLossy\n    mode\n    kind\n    uploadToCloud\n    uploadAccount\n    createdAt\n    available\n  }\n"): (typeof documents)["\n  fragment DropFolderFields on DropFolder {\n    id\n    path\n    libraryId\n    librarySourceId\n    enabled\n    duplicatePolicy\n    convertTo\n    convertBitRate\n    convertLossy\n    mode\n    kind\n    uploadToCloud\n    uploadAccount\n    createdAt\n    available\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DropFolders {\n    dropFolders {\n      ...DropFolderFields\n    }\n  }\n"): (typeof documents)["\n  query DropFolders {\n    dropFolders {\n      ...DropFolderFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateDropFolder($input: DropFolderInput!) {\n    createDropFolder(input: $input) {\n      ...DropFolderFields\n    }\n  }\n"): (typeof documents)["\n  mutation CreateDropFolder($input: DropFolderInput!) {\n    createDropFolder(input: $input) {\n      ...DropFolderFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateDropFolder($id: ID!, $input: DropFolderInput!) {\n    updateDropFolder(id: $id, input: $input) {\n      ...DropFolderFields\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateDropFolder($id: ID!, $input: DropFolderInput!) {\n    updateDropFolder(id: $id, input: $input) {\n      ...DropFolderFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteDropFolder($id: ID!) {\n    deleteDropFolder(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteDropFolder($id: ID!) {\n    deleteDropFolder(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ImportItemFields on ImportItem {\n    id\n    dropFolderId\n    path\n    size\n    status\n    reason\n    destinationPath\n    trackId\n    createdAt\n    updatedAt\n    suggestionState\n    suggestions {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      score\n      recordingMbid\n      releaseMbid\n    }\n    details {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      genre\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      durationMs\n    }\n  }\n"): (typeof documents)["\n  fragment ImportItemFields on ImportItem {\n    id\n    dropFolderId\n    path\n    size\n    status\n    reason\n    destinationPath\n    trackId\n    createdAt\n    updatedAt\n    suggestionState\n    suggestions {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      score\n      recordingMbid\n      releaseMbid\n    }\n    details {\n      title\n      artist\n      album\n      albumArtist\n      year\n      trackNumber\n      discNumber\n      genre\n      format\n      bitRate\n      sampleRate\n      bitDepth\n      durationMs\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ImportQueue($status: ImportStatus) {\n    importSummary {\n      pending\n      needsReview\n      duplicate\n      failed\n      ignored\n      imported\n    }\n    importItems(status: $status, first: 200) {\n      ...ImportItemFields\n    }\n  }\n"): (typeof documents)["\n  query ImportQueue($status: ImportStatus) {\n    importSummary {\n      pending\n      needsReview\n      duplicate\n      failed\n      ignored\n      imported\n    }\n    importItems(status: $status, first: 200) {\n      ...ImportItemFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AcceptImportItem($id: ID!, $tags: ImportTagsInput) {\n    acceptImportItem(id: $id, tags: $tags) {\n      ...ImportItemFields\n    }\n  }\n"): (typeof documents)["\n  mutation AcceptImportItem($id: ID!, $tags: ImportTagsInput) {\n    acceptImportItem(id: $id, tags: $tags) {\n      ...ImportItemFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RetryImportItem($id: ID!) {\n    retryImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n"): (typeof documents)["\n  mutation RetryImportItem($id: ID!) {\n    retryImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation IgnoreImportItem($id: ID!) {\n    ignoreImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n"): (typeof documents)["\n  mutation IgnoreImportItem($id: ID!) {\n    ignoreImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DiscardImportItem($id: ID!) {\n    discardImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n"): (typeof documents)["\n  mutation DiscardImportItem($id: ID!) {\n    discardImportItem(id: $id) {\n      ...ImportItemFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RatingMode {\n    serverInfo {\n      ratingMode\n    }\n  }\n"): (typeof documents)["\n  query RatingMode {\n    serverInfo {\n      ratingMode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetPanelMode($mode: PanelMode!) {\n    setPanelMode(mode: $mode)\n  }\n"): (typeof documents)["\n  mutation SetPanelMode($mode: PanelMode!) {\n    setPanelMode(mode: $mode)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetRatingMode($mode: RatingMode!) {\n    setRatingMode(mode: $mode)\n  }\n"): (typeof documents)["\n  mutation SetRatingMode($mode: RatingMode!) {\n    setRatingMode(mode: $mode)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment StatsTrackFields on Track {\n    id\n    title\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n  }\n"): (typeof documents)["\n  fragment StatsTrackFields on Track {\n    id\n    title\n    album {\n      id\n      title\n    }\n    artists {\n      artistId\n      name\n      role\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ListeningStatsFields on ListeningStats {\n    period\n    from\n    plays\n    listenedMs\n    distinctTracks\n    skips\n    listeners\n    activeDays\n    playsByHour\n    playsByWeekday\n    topGenres {\n      genre\n      plays\n    }\n    bucket\n    timeline {\n      start\n      plays\n      listenedMs\n    }\n    topTracks {\n      plays\n      track {\n        ...StatsTrackFields\n      }\n    }\n    topArtists {\n      plays\n      artist {\n        id\n        name\n      }\n    }\n    topAlbums {\n      plays\n      album {\n        id\n        title\n        artworkId\n        artist {\n          id\n          name\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment ListeningStatsFields on ListeningStats {\n    period\n    from\n    plays\n    listenedMs\n    distinctTracks\n    skips\n    listeners\n    activeDays\n    playsByHour\n    playsByWeekday\n    topGenres {\n      genre\n      plays\n    }\n    bucket\n    timeline {\n      start\n      plays\n      listenedMs\n    }\n    topTracks {\n      plays\n      track {\n        ...StatsTrackFields\n      }\n    }\n    topArtists {\n      plays\n      artist {\n        id\n        name\n      }\n    }\n    topAlbums {\n      plays\n      album {\n        id\n        title\n        artworkId\n        artist {\n          id\n          name\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ServerStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    serverStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      addedTracks\n      remotePlays\n      remoteListenedMs\n      library {\n        artists\n        albums\n        tracks\n        files\n        durationMs\n        sizeBytes\n        formats {\n          format\n          files\n          sizeBytes\n        }\n      }\n      listening {\n        ...ListeningStatsFields\n      }\n      users {\n        userId\n        userName\n        displayName\n        plays\n        listenedMs\n        lastPlayedAt\n        remote\n        server\n      }\n    }\n  }\n"): (typeof documents)["\n  query ServerStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    serverStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      addedTracks\n      remotePlays\n      remoteListenedMs\n      library {\n        artists\n        albums\n        tracks\n        files\n        durationMs\n        sizeBytes\n        formats {\n          format\n          files\n          sizeBytes\n        }\n      }\n      listening {\n        ...ListeningStatsFields\n      }\n      users {\n        userId\n        userName\n        displayName\n        plays\n        listenedMs\n        lastPlayedAt\n        remote\n        server\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyListeningStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    listeningStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      ...ListeningStatsFields\n    }\n    libraries {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query MyListeningStats($period: StatsPeriod!, $timeZone: String, $libraryId: ID) {\n    listeningStats(period: $period, timeZone: $timeZone, libraryId: $libraryId) {\n      ...ListeningStatsFields\n    }\n    libraries {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PlayHistory($after: String, $first: Int, $search: String) {\n    playHistory(after: $after, first: $first, search: $search) {\n      totalCount\n      nextCursor\n      items {\n        id\n        playedAt\n        playedMs\n        client\n        track {\n          id\n          title\n          artworkId\n          starred\n          canDelete\n          album {\n            id\n            title\n          }\n          artists {\n            artistId\n            name\n            role\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query PlayHistory($after: String, $first: Int, $search: String) {\n    playHistory(after: $after, first: $first, search: $search) {\n      totalCount\n      nextCursor\n      items {\n        id\n        playedAt\n        playedMs\n        client\n        track {\n          id\n          title\n          artworkId\n          starred\n          canDelete\n          album {\n            id\n            title\n          }\n          artists {\n            artistId\n            name\n            role\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeletePlays($input: DeletePlaysInput!) {\n    deletePlays(input: $input) {\n      deleted\n    }\n  }\n"): (typeof documents)["\n  mutation DeletePlays($input: DeletePlaysInput!) {\n    deletePlays(input: $input) {\n      deleted\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ClearPlayHistory {\n    clearPlayHistory {\n      deleted\n    }\n  }\n"): (typeof documents)["\n  mutation ClearPlayHistory {\n    clearPlayHistory {\n      deleted\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetTrackStarred($trackId: ID!, $starred: Boolean!) {\n    starTrack(trackId: $trackId, starred: $starred) {\n      id\n      starred\n    }\n  }\n"): (typeof documents)["\n  mutation SetTrackStarred($trackId: ID!, $starred: Boolean!) {\n    starTrack(trackId: $trackId, starred: $starred) {\n      id\n      starred\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddStarTracks($input: StarTracksInput!) {\n    addStarTracks(input: $input) {\n      changed\n    }\n  }\n"): (typeof documents)["\n  mutation AddStarTracks($input: StarTracksInput!) {\n    addStarTracks(input: $input) {\n      changed\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LibrarySummaries {\n    librarySummaries {\n      libraryId\n      tracks\n      albums\n      files\n      sizeBytes\n      durationMs\n      plays\n      listeners\n      lastPlayedAt\n    }\n  }\n"): (typeof documents)["\n  query LibrarySummaries {\n    librarySummaries {\n      libraryId\n      tracks\n      albums\n      files\n      sizeBytes\n      durationMs\n      plays\n      listeners\n      lastPlayedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment AppPasswordFields on AppPassword {\n    id\n    name\n    createdAt\n    lastUsedAt\n  }\n"): (typeof documents)["\n  fragment AppPasswordFields on AppPassword {\n    id\n    name\n    createdAt\n    lastUsedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SecondFactorFields on MySecondFactor {\n    enabled\n    totpEnabled\n    totpEnabledAt\n    recoveryCodesLeft\n    required\n    passkeys {\n      id\n      name\n      rpId\n      createdAt\n      lastUsedAt\n    }\n  }\n"): (typeof documents)["\n  fragment SecondFactorFields on MySecondFactor {\n    enabled\n    totpEnabled\n    totpEnabledAt\n    recoveryCodesLeft\n    required\n    passkeys {\n      id\n      name\n      rpId\n      createdAt\n      lastUsedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MySecondFactor {\n    mySecondFactor {\n      ...SecondFactorFields\n    }\n  }\n"): (typeof documents)["\n  query MySecondFactor {\n    mySecondFactor {\n      ...SecondFactorFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartTotpSetup {\n    startTotpSetup {\n      secret\n      uri\n    }\n  }\n"): (typeof documents)["\n  mutation StartTotpSetup {\n    startTotpSetup {\n      secret\n      uri\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ConfirmTotpSetup($code: String!) {\n    confirmTotpSetup(code: $code) {\n      codes\n    }\n  }\n"): (typeof documents)["\n  mutation ConfirmTotpSetup($code: String!) {\n    confirmTotpSetup(code: $code) {\n      codes\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DisableTotp {\n    disableTotp\n  }\n"): (typeof documents)["\n  mutation DisableTotp {\n    disableTotp\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PasskeyRegistrationOptions {\n    passkeyRegistrationOptions {\n      options\n    }\n  }\n"): (typeof documents)["\n  mutation PasskeyRegistrationOptions {\n    passkeyRegistrationOptions {\n      options\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RegisterPasskey($name: String, $attestation: String!) {\n    registerPasskey(name: $name, attestation: $attestation) {\n      recoveryCodes\n    }\n  }\n"): (typeof documents)["\n  mutation RegisterPasskey($name: String, $attestation: String!) {\n    registerPasskey(name: $name, attestation: $attestation) {\n      recoveryCodes\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RenamePasskey($id: ID!, $name: String!) {\n    renamePasskey(id: $id, name: $name) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation RenamePasskey($id: ID!, $name: String!) {\n    renamePasskey(id: $id, name: $name) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemovePasskey($id: ID!) {\n    removePasskey(id: $id)\n  }\n"): (typeof documents)["\n  mutation RemovePasskey($id: ID!) {\n    removePasskey(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RegenerateRecoveryCodes {\n    regenerateRecoveryCodes {\n      codes\n    }\n  }\n"): (typeof documents)["\n  mutation RegenerateRecoveryCodes {\n    regenerateRecoveryCodes {\n      codes\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResetUserSecondFactor($userId: ID!) {\n    resetUserSecondFactor(userId: $userId)\n  }\n"): (typeof documents)["\n  mutation ResetUserSecondFactor($userId: ID!) {\n    resetUserSecondFactor(userId: $userId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SecondFactorPolicy {\n    secondFactorPolicy {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n"): (typeof documents)["\n  query SecondFactorPolicy {\n    secondFactorPolicy {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetSecondFactorPolicy($required: Boolean!) {\n    setSecondFactorPolicy(required: $required) {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n"): (typeof documents)["\n  mutation SetSecondFactorPolicy($required: Boolean!) {\n    setSecondFactorPolicy(required: $required) {\n      required\n      setByEnvironment\n      usersWithout\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AppPasswords {\n    appPasswords {\n      ...AppPasswordFields\n    }\n  }\n"): (typeof documents)["\n  query AppPasswords {\n    appPasswords {\n      ...AppPasswordFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateAppPassword($name: String!) {\n    createAppPassword(name: $name) {\n      secret\n      appPassword {\n        ...AppPasswordFields\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation CreateAppPassword($name: String!) {\n    createAppPassword(name: $name) {\n      secret\n      appPassword {\n        ...AppPasswordFields\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteAppPassword($id: ID!) {\n    deleteAppPassword(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteAppPassword($id: ID!) {\n    deleteAppPassword(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment FrontendFields on Frontend {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    isDefault\n    path\n    installedAt\n    openSource\n    blocked\n    packs {\n      id\n      name\n      description\n      url\n      state\n      files\n      totalFiles\n      bytes\n      totalBytes\n      error\n    }\n  }\n"): (typeof documents)["\n  fragment FrontendFields on Frontend {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    isDefault\n    path\n    installedAt\n    openSource\n    blocked\n    packs {\n      id\n      name\n      description\n      url\n      state\n      files\n      totalFiles\n      bytes\n      totalBytes\n      error\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Frontends {\n    frontends {\n      ...FrontendFields\n    }\n  }\n"): (typeof documents)["\n  query Frontends {\n    frontends {\n      ...FrontendFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation InstallFrontendFromUrl($url: String!) {\n    installFrontendFromUrl(url: $url) {\n      ...FrontendFields\n    }\n  }\n"): (typeof documents)["\n  mutation InstallFrontendFromUrl($url: String!) {\n    installFrontendFromUrl(url: $url) {\n      ...FrontendFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetDefaultFrontend($id: String!) {\n    setDefaultFrontend(id: $id) {\n      ...FrontendFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetDefaultFrontend($id: String!) {\n    setDefaultFrontend(id: $id) {\n      ...FrontendFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StoreFrontendPack($id: String!, $packId: String!) {\n    storeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n"): (typeof documents)["\n  mutation StoreFrontendPack($id: String!, $packId: String!) {\n    storeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveFrontendPack($id: String!, $packId: String!) {\n    removeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n"): (typeof documents)["\n  mutation RemoveFrontendPack($id: String!, $packId: String!) {\n    removeFrontendPack(id: $id, packId: $packId) {\n      ...FrontendFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UninstallFrontend($id: String!) {\n    uninstallFrontend(id: $id)\n  }\n"): (typeof documents)["\n  mutation UninstallFrontend($id: String!) {\n    uninstallFrontend(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExtensionFields on Extension {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    enabled\n    status\n    errorCode\n    restartRequired\n    routes\n    basePath\n    adminUrl\n    iconUrl\n    managed\n    openSource\n    blocked\n    usesCore\n  }\n"): (typeof documents)["\n  fragment ExtensionFields on Extension {\n    id\n    name\n    version\n    description\n    author\n    license\n    homepage\n    builtIn\n    enabled\n    status\n    errorCode\n    restartRequired\n    routes\n    basePath\n    adminUrl\n    iconUrl\n    managed\n    openSource\n    blocked\n    usesCore\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Extensions {\n    extensions {\n      ...ExtensionFields\n    }\n  }\n"): (typeof documents)["\n  query Extensions {\n    extensions {\n      ...ExtensionFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation InstallExtensionFromUrl($url: String!) {\n    installExtensionFromUrl(url: $url) {\n      ...ExtensionFields\n    }\n  }\n"): (typeof documents)["\n  mutation InstallExtensionFromUrl($url: String!) {\n    installExtensionFromUrl(url: $url) {\n      ...ExtensionFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment TranscodingFields on TranscodingStatus {\n    cacheBytes\n    cacheFiles\n    working\n    ffmpegAvailable\n    formats\n    settings {\n      cacheEnabled\n      cacheMaxBytes\n      cacheMaxAgeDays\n      pregenerateLibraries\n      pregenerateOnlyLossless\n      pregenerate {\n        format\n        bitRate\n      }\n    }\n    pregenerated {\n      format\n      bitRate\n      done\n      total\n      bytes\n      estimatedBytes\n    }\n  }\n"): (typeof documents)["\n  fragment TranscodingFields on TranscodingStatus {\n    cacheBytes\n    cacheFiles\n    working\n    ffmpegAvailable\n    formats\n    settings {\n      cacheEnabled\n      cacheMaxBytes\n      cacheMaxAgeDays\n      pregenerateLibraries\n      pregenerateOnlyLossless\n      pregenerate {\n        format\n        bitRate\n      }\n    }\n    pregenerated {\n      format\n      bitRate\n      done\n      total\n      bytes\n      estimatedBytes\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Transcoding {\n    transcoding {\n      ...TranscodingFields\n    }\n  }\n"): (typeof documents)["\n  query Transcoding {\n    transcoding {\n      ...TranscodingFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetTranscodingSettings($input: SetTranscodingSettingsInput!) {\n    setTranscodingSettings(input: $input) {\n      ...TranscodingFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetTranscodingSettings($input: SetTranscodingSettingsInput!) {\n    setTranscodingSettings(input: $input) {\n      ...TranscodingFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ClearTranscodeCache {\n    clearTranscodeCache {\n      ...TranscodingFields\n    }\n  }\n"): (typeof documents)["\n  mutation ClearTranscodeCache {\n    clearTranscodeCache {\n      ...TranscodingFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ServerUpdateFields on ServerUpdate {\n    enabled\n    currentVersion\n    installKind\n    updateAvailable\n    checkedAt\n    errorCode\n    latest {\n      version\n      name\n      notes\n      url\n      publishedAt\n      prerelease\n    }\n    changes {\n      area\n      text\n      url\n    }\n    moreChanges\n    versionsBehind\n    install {\n      downloads {\n        name\n        url\n        size\n      }\n      commands {\n        kind\n        script\n      }\n      guideUrl\n      updatesItself\n      dataInContainer\n      mounts\n      librariesOutsideMounts\n      selfUpdate\n    }\n  }\n"): (typeof documents)["\n  fragment ServerUpdateFields on ServerUpdate {\n    enabled\n    currentVersion\n    installKind\n    updateAvailable\n    checkedAt\n    errorCode\n    latest {\n      version\n      name\n      notes\n      url\n      publishedAt\n      prerelease\n    }\n    changes {\n      area\n      text\n      url\n    }\n    moreChanges\n    versionsBehind\n    install {\n      downloads {\n        name\n        url\n        size\n      }\n      commands {\n        kind\n        script\n      }\n      guideUrl\n      updatesItself\n      dataInContainer\n      mounts\n      librariesOutsideMounts\n      selfUpdate\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ServerUpdateInstall {\n    serverUpdateInstall {\n      state\n      version\n      errorCode\n    }\n  }\n"): (typeof documents)["\n  query ServerUpdateInstall {\n    serverUpdateInstall {\n      state\n      version\n      errorCode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation InstallServerUpdate {\n    installServerUpdate {\n      state\n      version\n      errorCode\n    }\n  }\n"): (typeof documents)["\n  mutation InstallServerUpdate {\n    installServerUpdate {\n      state\n      version\n      errorCode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ServerUpdate {\n    serverUpdate {\n      ...ServerUpdateFields\n    }\n  }\n"): (typeof documents)["\n  query ServerUpdate {\n    serverUpdate {\n      ...ServerUpdateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CheckServerUpdate {\n    checkServerUpdate {\n      ...ServerUpdateFields\n    }\n  }\n"): (typeof documents)["\n  mutation CheckServerUpdate {\n    checkServerUpdate {\n      ...ServerUpdateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetServerUpdateSettings($input: SetServerUpdateSettingsInput!) {\n    setServerUpdateSettings(input: $input) {\n      ...ServerUpdateFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetServerUpdateSettings($input: SetServerUpdateSettingsInput!) {\n    setServerUpdateSettings(input: $input) {\n      ...ServerUpdateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SharingFields on SharingStatus {\n    publicLinks\n    jamGuests\n    guestAddLimit\n    maxGuests\n    canShareLinks\n    publicUrl\n    publicUrlSetByEnvironment\n    jamDeletePlaylist\n    invitationSignup\n    canInvite\n  }\n"): (typeof documents)["\n  fragment SharingFields on SharingStatus {\n    publicLinks\n    jamGuests\n    guestAddLimit\n    maxGuests\n    canShareLinks\n    publicUrl\n    publicUrlSetByEnvironment\n    jamDeletePlaylist\n    invitationSignup\n    canInvite\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Sharing {\n    sharing {\n      ...SharingFields\n    }\n  }\n"): (typeof documents)["\n  query Sharing {\n    sharing {\n      ...SharingFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetSharingSettings($input: SharingSettingsInput!) {\n    setSharingSettings(input: $input) {\n      ...SharingFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetSharingSettings($input: SharingSettingsInput!) {\n    setSharingSettings(input: $input) {\n      ...SharingFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ExtensionMarketplace($language: String, $refresh: Boolean) {\n    extensionMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      extensions {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        pricing\n        pricingUrl\n      }\n    }\n  }\n"): (typeof documents)["\n  query ExtensionMarketplace($language: String, $refresh: Boolean) {\n    extensionMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      extensions {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        pricing\n        pricingUrl\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PlayerMarketplace($language: String, $refresh: Boolean) {\n    playerMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      players {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        isDefault\n        pricing\n        pricingUrl\n      }\n    }\n  }\n"): (typeof documents)["\n  query PlayerMarketplace($language: String, $refresh: Boolean) {\n    playerMarketplace(language: $language, refresh: $refresh) {\n      available\n      errorCode\n      fetchedAt\n      source\n      players {\n        id\n        name\n        description\n        author\n        homepage\n        license\n        iconUrl\n        official\n        categories\n        version\n        size\n        minServerVersion\n        compatible\n        installedVersion\n        updateAvailable\n        builtIn\n        isDefault\n        pricing\n        pricingUrl\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation InstallMarketplacePlayer($input: InstallMarketplacePlayerInput!) {\n    installMarketplacePlayer(input: $input) {\n      id\n      name\n      version\n      isDefault\n    }\n  }\n"): (typeof documents)["\n  mutation InstallMarketplacePlayer($input: InstallMarketplacePlayerInput!) {\n    installMarketplacePlayer(input: $input) {\n      id\n      name\n      version\n      isDefault\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation InstallMarketplaceExtension($input: InstallMarketplaceExtensionInput!) {\n    installMarketplaceExtension(input: $input) {\n      ...ExtensionFields\n    }\n  }\n"): (typeof documents)["\n  mutation InstallMarketplaceExtension($input: InstallMarketplaceExtensionInput!) {\n    installMarketplaceExtension(input: $input) {\n      ...ExtensionFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetExtensionEnabled($id: String!, $enabled: Boolean!) {\n    setExtensionEnabled(id: $id, enabled: $enabled) {\n      ...ExtensionFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetExtensionEnabled($id: String!, $enabled: Boolean!) {\n    setExtensionEnabled(id: $id, enabled: $enabled) {\n      ...ExtensionFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RestartServer {\n    restartServer {\n      restartRequired\n    }\n  }\n"): (typeof documents)["\n  mutation RestartServer {\n    restartServer {\n      restartRequired\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UninstallExtension($id: String!) {\n    uninstallExtension(id: $id)\n  }\n"): (typeof documents)["\n  mutation UninstallExtension($id: String!) {\n    uninstallExtension(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MstreamImportJobFields on MstreamImportJob {\n    id\n    kind\n    source\n    status\n    createdAt\n    finishedAt\n    librariesCreated\n    usersCreated\n    playlists\n    ratings\n    plays\n    unmatched\n    errorCode\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    canRetry\n  }\n"): (typeof documents)["\n  fragment MstreamImportJobFields on MstreamImportJob {\n    id\n    kind\n    source\n    status\n    createdAt\n    finishedAt\n    librariesCreated\n    usersCreated\n    playlists\n    ratings\n    plays\n    unmatched\n    errorCode\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    canRetry\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MstreamAnalysisFields on MstreamAnalysis {\n    version\n    libraries {\n      vpath\n      root\n      rootExists\n      sourceId\n      files\n    }\n    users {\n      userName\n      isAdmin\n      vpaths\n      exists\n      canSignIn\n    }\n    playlists\n    ratedTracks\n    playedTracks\n  }\n"): (typeof documents)["\n  fragment MstreamAnalysisFields on MstreamAnalysis {\n    version\n    libraries {\n      vpath\n      root\n      rootExists\n      sourceId\n      files\n    }\n    users {\n      userName\n      isAdmin\n      vpaths\n      exists\n      canSignIn\n    }\n    playlists\n    ratedTracks\n    playedTracks\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MstreamImports {\n    mstreamImports {\n      ...MstreamImportJobFields\n    }\n  }\n"): (typeof documents)["\n  query MstreamImports {\n    mstreamImports {\n      ...MstreamImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DlnaImportJobFields on DlnaImportJob {\n    id\n    serverName\n    folders\n    libraryId\n    libraryName\n    status\n    found\n    copied\n    duplicates\n    failed\n    copiedBytes\n    createdAt\n    finishedAt\n    errorCode\n    failures {\n      title\n      artist\n      album\n      reason\n    }\n  }\n"): (typeof documents)["\n  fragment DlnaImportJobFields on DlnaImportJob {\n    id\n    serverName\n    folders\n    libraryId\n    libraryName\n    status\n    found\n    copied\n    duplicates\n    failed\n    copiedBytes\n    createdAt\n    finishedAt\n    errorCode\n    failures {\n      title\n      artist\n      album\n      reason\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DlnaImports {\n    dlnaImports {\n      ...DlnaImportJobFields\n    }\n  }\n"): (typeof documents)["\n  query DlnaImports {\n    dlnaImports {\n      ...DlnaImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DlnaMediaServers {\n    dlnaMediaServers {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n"): (typeof documents)["\n  query DlnaMediaServers {\n    dlnaMediaServers {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DlnaMediaServer($location: String!) {\n    dlnaMediaServer(location: $location) {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n"): (typeof documents)["\n  query DlnaMediaServer($location: String!) {\n    dlnaMediaServer(location: $location) {\n      id\n      name\n      manufacturer\n      model\n      location\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BrowseDlnaMediaServer($location: String!, $folderId: String) {\n    browseDlnaMediaServer(location: $location, folderId: $folderId) {\n      id\n      tracks\n      truncated\n      folders {\n        id\n        title\n        childCount\n      }\n    }\n  }\n"): (typeof documents)["\n  query BrowseDlnaMediaServer($location: String!, $folderId: String) {\n    browseDlnaMediaServer(location: $location, folderId: $folderId) {\n      id\n      tracks\n      truncated\n      folders {\n        id\n        title\n        childCount\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartDlnaImport($input: StartDlnaImportInput!) {\n    startDlnaImport(input: $input) {\n      ...DlnaImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation StartDlnaImport($input: StartDlnaImportInput!) {\n    startDlnaImport(input: $input) {\n      ...DlnaImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteDlnaImport($id: ID!) {\n    deleteDlnaImport(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteDlnaImport($id: ID!) {\n    deleteDlnaImport(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteMstreamImport($id: ID!) {\n    deleteMstreamImport(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteMstreamImport($id: ID!) {\n    deleteMstreamImport(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ClearImportHistory {\n    clearImportHistory\n  }\n"): (typeof documents)["\n  mutation ClearImportHistory {\n    clearImportHistory\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelDlnaImport($id: ID!) {\n    cancelDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation CancelDlnaImport($id: ID!) {\n    cancelDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RetryDlnaImport($id: ID!) {\n    retryDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation RetryDlnaImport($id: ID!) {\n    retryDlnaImport(id: $id) {\n      ...DlnaImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AnalyzeMstreamFolder($folder: String!) {\n    analyzeMstreamFolder(folder: $folder) {\n      ...MstreamAnalysisFields\n    }\n  }\n"): (typeof documents)["\n  mutation AnalyzeMstreamFolder($folder: String!) {\n    analyzeMstreamFolder(folder: $folder) {\n      ...MstreamAnalysisFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AnalyzeMstreamServer($input: MstreamServerInput!) {\n    analyzeMstreamServer(input: $input) {\n      ...MstreamAnalysisFields\n    }\n  }\n"): (typeof documents)["\n  mutation AnalyzeMstreamServer($input: MstreamServerInput!) {\n    analyzeMstreamServer(input: $input) {\n      ...MstreamAnalysisFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RetryMstreamImport($id: ID!) {\n    retryMstreamImport(id: $id) {\n      ...MstreamImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation RetryMstreamImport($id: ID!) {\n    retryMstreamImport(id: $id) {\n      ...MstreamImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ImportMstream($input: ImportMstreamInput!) {\n    importMstream(input: $input) {\n      ...MstreamImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation ImportMstream($input: ImportMstreamInput!) {\n    importMstream(input: $input) {\n      ...MstreamImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DlnaStatusFields on DlnaStatus {\n    enabled\n    name\n    friendlyName\n    libraryIds\n    sections\n    ratingsUserId\n    addresses\n    convertsFormats\n    recordPlays\n    starTracksUserIds\n  }\n"): (typeof documents)["\n  fragment DlnaStatusFields on DlnaStatus {\n    enabled\n    name\n    friendlyName\n    libraryIds\n    sections\n    ratingsUserId\n    addresses\n    convertsFormats\n    recordPlays\n    starTracksUserIds\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyDlnaStarTracks {\n    myDlnaStarTracks {\n      available\n      shown\n      name\n    }\n  }\n"): (typeof documents)["\n  query MyDlnaStarTracks {\n    myDlnaStarTracks {\n      available\n      shown\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetMyDlnaStarTracks($shown: Boolean!) {\n    setMyDlnaStarTracks(shown: $shown) {\n      available\n      shown\n      name\n    }\n  }\n"): (typeof documents)["\n  mutation SetMyDlnaStarTracks($shown: Boolean!) {\n    setMyDlnaStarTracks(shown: $shown) {\n      available\n      shown\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MstreamStatusFields on MstreamStatus {\n    enabled\n    starThreshold\n    passwordSignIn\n    features\n    quickConnect\n    p2pEnabled\n    pairingCode\n  }\n"): (typeof documents)["\n  fragment MstreamStatusFields on MstreamStatus {\n    enabled\n    starThreshold\n    passwordSignIn\n    features\n    quickConnect\n    p2pEnabled\n    pairingCode\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Mstream {\n    mstream {\n      ...MstreamStatusFields\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n"): (typeof documents)["\n  query Mstream {\n    mstream {\n      ...MstreamStatusFields\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetMstreamSettings($input: MstreamSettingsInput!) {\n    setMstreamSettings(input: $input) {\n      ...MstreamStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetMstreamSettings($input: MstreamSettingsInput!) {\n    setMstreamSettings(input: $input) {\n      ...MstreamStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RotateMstreamQuickConnect {\n    rotateMstreamQuickConnect {\n      ...MstreamStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation RotateMstreamQuickConnect {\n    rotateMstreamQuickConnect {\n      ...MstreamStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Dlna {\n    dlna {\n      ...DlnaStatusFields\n    }\n    libraries {\n      id\n      name\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n"): (typeof documents)["\n  query Dlna {\n    dlna {\n      ...DlnaStatusFields\n    }\n    libraries {\n      id\n      name\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n    serverInfo {\n      ratingMode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetDlnaSettings($input: DlnaSettingsInput!) {\n    setDlnaSettings(input: $input) {\n      ...DlnaStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetDlnaSettings($input: DlnaSettingsInput!) {\n    setDlnaSettings(input: $input) {\n      ...DlnaStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetDlnaRecordPlays($record: Boolean!) {\n    setDlnaRecordPlays(record: $record) {\n      ...DlnaStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetDlnaRecordPlays($record: Boolean!) {\n    setDlnaRecordPlays(record: $record) {\n      ...DlnaStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DlnaRendererFields on DlnaRenderer {\n    id\n    name\n    manufacturer\n    model\n    address\n    manual\n  }\n"): (typeof documents)["\n  fragment DlnaRendererFields on DlnaRenderer {\n    id\n    name\n    manufacturer\n    model\n    address\n    manual\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DlnaRenderers {\n    dlnaRenderers {\n      ...DlnaRendererFields\n    }\n  }\n"): (typeof documents)["\n  query DlnaRenderers {\n    dlnaRenderers {\n      ...DlnaRendererFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DlnaRendererStateFields on DlnaRendererState {\n    renderer {\n      ...DlnaRendererFields\n    }\n    state\n    positionMs\n    durationMs\n    volume\n    queue\n    queueIndex\n    startedByYou\n    track {\n      id\n      title\n      artworkId\n      album {\n        title\n      }\n      artists {\n        name\n        role\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment DlnaRendererStateFields on DlnaRendererState {\n    renderer {\n      ...DlnaRendererFields\n    }\n    state\n    positionMs\n    durationMs\n    volume\n    queue\n    queueIndex\n    startedByYou\n    track {\n      id\n      title\n      artworkId\n      album {\n        title\n      }\n      artists {\n        name\n        role\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DlnaRenderer($id: String!) {\n    dlnaRenderer(id: $id) {\n      ...DlnaRendererStateFields\n    }\n  }\n"): (typeof documents)["\n  query DlnaRenderer($id: String!) {\n    dlnaRenderer(id: $id) {\n      ...DlnaRendererStateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddDlnaRenderer($url: String!) {\n    addDlnaRenderer(url: $url) {\n      ...DlnaRendererFields\n    }\n  }\n"): (typeof documents)["\n  mutation AddDlnaRenderer($url: String!) {\n    addDlnaRenderer(url: $url) {\n      ...DlnaRendererFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PlayOnDlnaRenderer($input: PlayOnDlnaRendererInput!) {\n    playOnDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n"): (typeof documents)["\n  mutation PlayOnDlnaRenderer($input: PlayOnDlnaRendererInput!) {\n    playOnDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ControlDlnaRenderer($input: ControlDlnaRendererInput!) {\n    controlDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n"): (typeof documents)["\n  mutation ControlDlnaRenderer($input: ControlDlnaRendererInput!) {\n    controlDlnaRenderer(input: $input) {\n      ...DlnaRendererStateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetDlnaRendererVolume($rendererId: String!, $volume: Int!) {\n    setDlnaRendererVolume(rendererId: $rendererId, volume: $volume) {\n      ...DlnaRendererStateFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetDlnaRendererVolume($rendererId: String!, $volume: Int!) {\n    setDlnaRendererVolume(rendererId: $rendererId, volume: $volume) {\n      ...DlnaRendererStateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DlnaAlbumSearch($search: String!) {\n    albums(search: $search, first: 8) {\n      items {\n        id\n        title\n        artist {\n          name\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query DlnaAlbumSearch($search: String!) {\n    albums(search: $search, first: 8) {\n      items {\n        id\n        title\n        artist {\n          name\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DlnaAlbumTracks($albumId: ID!) {\n    tracks(albumId: $albumId) {\n      items {\n        id\n      }\n    }\n  }\n"): (typeof documents)["\n  query DlnaAlbumTracks($albumId: ID!) {\n    tracks(albumId: $albumId) {\n      items {\n        id\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment P2PStatusFields on P2PStatus {\n    enabled\n    available\n    running\n    errorCode\n    nodeId\n    name\n    customName\n    relay\n    relayUrl\n    homeRelay\n    relayConnected\n    bandwidthKbps\n    maxStreams\n    connectedPeers\n    activeStreams\n    currentBytesPerSecond\n    peakBytesPerSecond\n  }\n"): (typeof documents)["\n  fragment P2PStatusFields on P2PStatus {\n    enabled\n    available\n    running\n    errorCode\n    nodeId\n    name\n    customName\n    relay\n    relayUrl\n    homeRelay\n    relayConnected\n    bandwidthKbps\n    maxStreams\n    connectedPeers\n    activeStreams\n    currentBytesPerSecond\n    peakBytesPerSecond\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment NetworkPeerFields on NetworkPeer {\n    id\n    kind\n    source\n    name\n    nodeId\n    userId\n    userName\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    libraryIds\n    createdAt\n    expiresAt\n    revokedAt\n    lastSeenAt\n    online\n    activeStreams\n    bytesSent\n    bytesReceived\n    currentBytesPerSecond\n    averageBytesPerSecond\n    peakBytesPerSecond\n    streams\n  }\n"): (typeof documents)["\n  fragment NetworkPeerFields on NetworkPeer {\n    id\n    kind\n    source\n    name\n    nodeId\n    userId\n    userName\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    libraryIds\n    createdAt\n    expiresAt\n    revokedAt\n    lastSeenAt\n    online\n    activeStreams\n    bytesSent\n    bytesReceived\n    currentBytesPerSecond\n    averageBytesPerSecond\n    peakBytesPerSecond\n    streams\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ReceivedShareFields on ReceivedShare {\n    id\n    name\n    nodeId\n    libraryId\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    active\n    online\n    createdAt\n    lastContactAt\n    copy {\n      status\n      total\n      copied\n      skipped\n      errorCode\n    }\n    sharePlays\n  }\n"): (typeof documents)["\n  fragment ReceivedShareFields on ReceivedShare {\n    id\n    name\n    nodeId\n    libraryId\n    rules {\n      allowDownload\n      maxBitRate\n      bandwidthKbps\n      maxStreams\n      allowCache\n      countPlays\n    }\n    active\n    online\n    createdAt\n    lastContactAt\n    copy {\n      status\n      total\n      copied\n      skipped\n      errorCode\n    }\n    sharePlays\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query P2PActivityLog($input: P2PActivityQuery!) {\n    p2pActivityLog(input: $input) {\n      totalCount\n      offset\n      items {\n        id\n        at\n        kind\n        peerId\n        peerName\n        detail\n      }\n    }\n  }\n"): (typeof documents)["\n  query P2PActivityLog($input: P2PActivityQuery!) {\n    p2pActivityLog(input: $input) {\n      totalCount\n      offset\n      items {\n        id\n        at\n        kind\n        peerId\n        peerName\n        detail\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RenameReceivedShare($input: RenameReceivedShareInput!) {\n    renameReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n"): (typeof documents)["\n  mutation RenameReceivedShare($input: RenameReceivedShareInput!) {\n    renameReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment StreamingDefaultsFields on StreamingDefaults {\n    desktop {\n      format\n      maxBitRate\n    }\n    web {\n      format\n      maxBitRate\n    }\n    mobile {\n      format\n      maxBitRate\n    }\n  }\n"): (typeof documents)["\n  fragment StreamingDefaultsFields on StreamingDefaults {\n    desktop {\n      format\n      maxBitRate\n    }\n    web {\n      format\n      maxBitRate\n    }\n    mobile {\n      format\n      maxBitRate\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query StreamingDefaults {\n    streamingDefaults {\n      ...StreamingDefaultsFields\n    }\n    serverInfo {\n      transcodingFormats\n    }\n  }\n"): (typeof documents)["\n  query StreamingDefaults {\n    streamingDefaults {\n      ...StreamingDefaultsFields\n    }\n    serverInfo {\n      transcodingFormats\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetStreamingDefaults($input: SetStreamingDefaultsInput!) {\n    setStreamingDefaults(input: $input) {\n      ...StreamingDefaultsFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetStreamingDefaults($input: SetStreamingDefaultsInput!) {\n    setStreamingDefaults(input: $input) {\n      ...StreamingDefaultsFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment RemoteLibrarySettingsFields on RemoteLibrarySettings {\n    cacheEnabled\n    cacheMaxBytes\n    cacheMaxAgeDays\n    transcoding\n    cacheBytes\n    cacheFiles\n  }\n"): (typeof documents)["\n  fragment RemoteLibrarySettingsFields on RemoteLibrarySettings {\n    cacheEnabled\n    cacheMaxBytes\n    cacheMaxAgeDays\n    transcoding\n    cacheBytes\n    cacheFiles\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query RemoteLibrarySettings {\n    remoteLibrarySettings {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n"): (typeof documents)["\n  query RemoteLibrarySettings {\n    remoteLibrarySettings {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetRemoteLibrarySettings($input: SetRemoteLibrarySettingsInput!) {\n    setRemoteLibrarySettings(input: $input) {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetRemoteLibrarySettings($input: SetRemoteLibrarySettingsInput!) {\n    setRemoteLibrarySettings(input: $input) {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ClearRemoteLibraryCache {\n    clearRemoteLibraryCache {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n"): (typeof documents)["\n  mutation ClearRemoteLibraryCache {\n    clearRemoteLibraryCache {\n      ...RemoteLibrarySettingsFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetReceivedSharePlays($input: SetReceivedSharePlaysInput!) {\n    setReceivedSharePlays(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetReceivedSharePlays($input: SetReceivedSharePlaysInput!) {\n    setReceivedSharePlays(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Network {\n    p2pStatus {\n      ...P2PStatusFields\n    }\n    networkPeers {\n      ...NetworkPeerFields\n    }\n    receivedShares {\n      ...ReceivedShareFields\n    }\n    libraries {\n      id\n      name\n      sources {\n        id\n        kind\n        location\n      }\n    }\n  }\n"): (typeof documents)["\n  query Network {\n    p2pStatus {\n      ...P2PStatusFields\n    }\n    networkPeers {\n      ...NetworkPeerFields\n    }\n    receivedShares {\n      ...ReceivedShareFields\n    }\n    libraries {\n      id\n      name\n      sources {\n        id\n        kind\n        location\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WishFields on Wish {\n    id\n    title\n    artist\n    album\n    note\n    status\n    createdAt\n    obtainedAt\n    matchedBy\n    foundWhenAdded\n    seen\n    durationMs\n    musicBrainzRecordingId\n    sourceUrl\n    sourceService\n    artworkId\n    owner {\n      id\n      userName\n      displayName\n    }\n    targetLibraryId\n    wantsVideo\n    videoObtainedAt\n    videoSeen\n    track {\n      id\n      title\n      durationMs\n      libraryIds\n      artists {\n        name\n      }\n      album {\n        id\n        title\n      }\n      files {\n        format\n        bitRate\n        sampleRate\n        bitDepth\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment WishFields on Wish {\n    id\n    title\n    artist\n    album\n    note\n    status\n    createdAt\n    obtainedAt\n    matchedBy\n    foundWhenAdded\n    seen\n    durationMs\n    musicBrainzRecordingId\n    sourceUrl\n    sourceService\n    artworkId\n    owner {\n      id\n      userName\n      displayName\n    }\n    targetLibraryId\n    wantsVideo\n    videoObtainedAt\n    videoSeen\n    track {\n      id\n      title\n      durationMs\n      libraryIds\n      artists {\n        name\n      }\n      album {\n        id\n        title\n      }\n      files {\n        format\n        bitRate\n        sampleRate\n        bitDepth\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UploadTargets {\n    libraries {\n      id\n      name\n      canUpload\n      personal\n    }\n    uploadSettings {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n"): (typeof documents)["\n  query UploadTargets {\n    libraries {\n      id\n      name\n      canUpload\n      personal\n    }\n    uploadSettings {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetUploadSettings($input: SetUploadSettingsInput!) {\n    setUploadSettings(input: $input) {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n"): (typeof documents)["\n  mutation SetUploadSettings($input: SetUploadSettingsInput!) {\n    setUploadSettings(input: $input) {\n      defaultLibraryId\n      defaultLibraryName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WishList($scope: WishListScope) {\n    wishList(scope: $scope) {\n      wanted\n      unseen\n      items {\n        ...WishFields\n      }\n    }\n  }\n"): (typeof documents)["\n  query WishList($scope: WishListScope) {\n    wishList(scope: $scope) {\n      wanted\n      unseen\n      items {\n        ...WishFields\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddWish($input: WishInput!) {\n    addWish(input: $input) {\n      ...WishFields\n    }\n  }\n"): (typeof documents)["\n  mutation AddWish($input: WishInput!) {\n    addWish(input: $input) {\n      ...WishFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResolveWishLink($input: ResolveWishLinkInput!) {\n    resolveWishLink(input: $input) {\n      service\n      url\n      title\n      artist\n      album\n      durationMs\n      musicBrainzRecordingId\n      artworkId\n    }\n  }\n"): (typeof documents)["\n  mutation ResolveWishLink($input: ResolveWishLinkInput!) {\n    resolveWishLink(input: $input) {\n      service\n      url\n      title\n      artist\n      album\n      durationMs\n      musicBrainzRecordingId\n      artworkId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveWish($id: ID!) {\n    removeWish(id: $id)\n  }\n"): (typeof documents)["\n  mutation RemoveWish($id: ID!) {\n    removeWish(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MarkWishesSeen {\n    markWishesSeen\n  }\n"): (typeof documents)["\n  mutation MarkWishesSeen {\n    markWishesSeen\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription WishObtained {\n    wishObtained {\n      wishId\n      title\n      artist\n      trackId\n    }\n  }\n"): (typeof documents)["\n  subscription WishObtained {\n    wishObtained {\n      wishId\n      title\n      artist\n      trackId\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyDevices {\n    networkPeers(kind: DEVICE) {\n      ...NetworkPeerFields\n    }\n  }\n"): (typeof documents)["\n  query MyDevices {\n    networkPeers(kind: DEVICE) {\n      ...NetworkPeerFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetP2PSettings($input: P2PSettingsInput!) {\n    setP2pSettings(input: $input) {\n      ...P2PStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetP2PSettings($input: P2PSettingsInput!) {\n    setP2pSettings(input: $input) {\n      ...P2PStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateDeviceInvitation($input: CreateDeviceInvitationInput!) {\n    createDeviceInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n"): (typeof documents)["\n  mutation CreateDeviceInvitation($input: CreateDeviceInvitationInput!) {\n    createDeviceInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateShareInvitation($input: CreateShareInvitationInput!) {\n    createShareInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n"): (typeof documents)["\n  mutation CreateShareInvitation($input: CreateShareInvitationInput!) {\n    createShareInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateNetworkPeer($input: UpdateNetworkPeerInput!) {\n    updateNetworkPeer(input: $input) {\n      ...NetworkPeerFields\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateNetworkPeer($input: UpdateNetworkPeerInput!) {\n    updateNetworkPeer(input: $input) {\n      ...NetworkPeerFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RevokeNetworkPeer($id: ID!) {\n    revokeNetworkPeer(id: $id) {\n      ...NetworkPeerFields\n    }\n  }\n"): (typeof documents)["\n  mutation RevokeNetworkPeer($id: ID!) {\n    revokeNetworkPeer(id: $id) {\n      ...NetworkPeerFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AcceptShare($link: String!) {\n    acceptShare(link: $link) {\n      ...ReceivedShareFields\n    }\n  }\n"): (typeof documents)["\n  mutation AcceptShare($link: String!) {\n    acceptShare(link: $link) {\n      ...ReceivedShareFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CopyReceivedShare($input: CopyReceivedShareInput!) {\n    copyReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n"): (typeof documents)["\n  mutation CopyReceivedShare($input: CopyReceivedShareInput!) {\n    copyReceivedShare(input: $input) {\n      ...ReceivedShareFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DatabaseStatusFields on DatabaseStatus {\n    provider\n    lockedByEnvironment\n    location\n    sizeBytes\n    migration {\n      phase\n      tables {\n        name\n        rows\n        copied\n      }\n      rows\n      copied\n      errorCode\n      startedAt\n      finishedAt\n    }\n    previousSqlite {\n      path\n      sizeBytes\n      exists\n      migratedAt\n    }\n  }\n"): (typeof documents)["\n  fragment DatabaseStatusFields on DatabaseStatus {\n    provider\n    lockedByEnvironment\n    location\n    sizeBytes\n    migration {\n      phase\n      tables {\n        name\n        rows\n        copied\n      }\n      rows\n      copied\n      errorCode\n      startedAt\n      finishedAt\n    }\n    previousSqlite {\n      path\n      sizeBytes\n      exists\n      migratedAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Database {\n    database {\n      ...DatabaseStatusFields\n    }\n  }\n"): (typeof documents)["\n  query Database {\n    database {\n      ...DatabaseStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation TestPostgresConnection($connectionString: String!) {\n    testPostgresConnection(connectionString: $connectionString) {\n      success\n      error\n    }\n  }\n"): (typeof documents)["\n  mutation TestPostgresConnection($connectionString: String!) {\n    testPostgresConnection(connectionString: $connectionString) {\n      success\n      error\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MigrateToPostgres($connectionString: String!) {\n    migrateToPostgres(connectionString: $connectionString) {\n      ...DatabaseStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation MigrateToPostgres($connectionString: String!) {\n    migrateToPostgres(connectionString: $connectionString) {\n      ...DatabaseStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment UltimateCloudStatusFields on UltimateCloudStatus {\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      usedBytes\n      limitBytes\n      readOnly\n      renewsAt\n      checkedAt\n    }\n    tier\n    capabilities\n    errorCode\n    libraries {\n      libraryId\n      name\n      collection\n    }\n    plus {\n      installed\n      available\n      extensionId\n    }\n    enabled\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n"): (typeof documents)["\n  fragment UltimateCloudStatusFields on UltimateCloudStatus {\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      usedBytes\n      limitBytes\n      readOnly\n      renewsAt\n      checkedAt\n    }\n    tier\n    capabilities\n    errorCode\n    libraries {\n      libraryId\n      name\n      collection\n    }\n    plus {\n      installed\n      available\n      extensionId\n    }\n    enabled\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setUltimateCloudServices(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setUltimateCloudServices(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UltimateCloudAccounts {\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n      }\n    }\n  }\n"): (typeof documents)["\n  query UltimateCloudAccounts {\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MyUltimateCloudStatusFields on MyUltimateCloudStatus {\n    enabled\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      readOnly\n      checkedAt\n    }\n    tier\n    errorCode\n    libraryId\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n"): (typeof documents)["\n  fragment MyUltimateCloudStatusFields on MyUltimateCloudStatus {\n    enabled\n    state\n    account\n    ownerFirstName\n    linkedAt\n    pending {\n      userCode\n      verificationUri\n      verificationUriComplete\n      expiresAt\n    }\n    plan {\n      name\n      cloudStatus\n      readOnly\n      checkedAt\n    }\n    tier\n    errorCode\n    libraryId\n    services {\n      personalPlays\n      albumPlaythroughs\n      starTracks\n      metrics\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyUltimateCloud {\n    myUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  query MyUltimateCloud {\n    myUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartMyUltimateCloudLink($input: StartMyUltimateCloudLinkInput!) {\n    startMyUltimateCloudLink(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation StartMyUltimateCloudLink($input: StartMyUltimateCloudLinkInput!) {\n    startMyUltimateCloudLink(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelMyUltimateCloudLink {\n    cancelMyUltimateCloudLink {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation CancelMyUltimateCloudLink {\n    cancelMyUltimateCloudLink {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UnlinkMyUltimateCloud {\n    unlinkMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation UnlinkMyUltimateCloud {\n    unlinkMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RefreshMyUltimateCloud {\n    refreshMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation RefreshMyUltimateCloud {\n    refreshMyUltimateCloud {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetMyUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setMyUltimateCloudServices(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetMyUltimateCloudServices($input: UltimateCloudServicesInput!) {\n    setMyUltimateCloudServices(input: $input) {\n      ...MyUltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyUltimateCloudMetrics {\n    myUltimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n    }\n  }\n"): (typeof documents)["\n  query MyUltimateCloudMetrics {\n    myUltimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UltimateCloudMetrics {\n    ultimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongThisMonth {\n        title\n        artist\n        playCount\n      }\n      topSongThisYear {\n        title\n        artist\n        playCount\n      }\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistThisMonth {\n        artist\n        playCount\n      }\n      topArtistThisYear {\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n      topAlbumThisMonth {\n        title\n        artist\n        playCount\n      }\n      topAlbumThisYear {\n        title\n        artist\n        playCount\n      }\n      topAlbumAllTime {\n        title\n        artist\n        playCount\n      }\n      topGenreThisMonth {\n        genre\n        playCount\n      }\n      topGenreThisYear {\n        genre\n        playCount\n      }\n      topGenreAllTime {\n        genre\n        playCount\n      }\n      topDecade {\n        decadeStart\n        decadeEnd\n        playCount\n      }\n    }\n  }\n"): (typeof documents)["\n  query UltimateCloudMetrics {\n    ultimateCloudMetrics {\n      totalPlays\n      totalStreams\n      topSongThisMonth {\n        title\n        artist\n        playCount\n      }\n      topSongThisYear {\n        title\n        artist\n        playCount\n      }\n      topSongAllTime {\n        title\n        artist\n        playCount\n      }\n      topArtistThisMonth {\n        artist\n        playCount\n      }\n      topArtistThisYear {\n        artist\n        playCount\n      }\n      topArtistAllTime {\n        artist\n        playCount\n      }\n      topAlbumThisMonth {\n        title\n        artist\n        playCount\n      }\n      topAlbumThisYear {\n        title\n        artist\n        playCount\n      }\n      topAlbumAllTime {\n        title\n        artist\n        playCount\n      }\n      topGenreThisMonth {\n        genre\n        playCount\n      }\n      topGenreThisYear {\n        genre\n        playCount\n      }\n      topGenreAllTime {\n        genre\n        playCount\n      }\n      topDecade {\n        decadeStart\n        decadeEnd\n        playCount\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UltimateCloud {\n    ultimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  query UltimateCloud {\n    ultimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartUltimateCloudLink {\n    startUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation StartUltimateCloudLink {\n    startUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelUltimateCloudLink {\n    cancelUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation CancelUltimateCloudLink {\n    cancelUltimateCloudLink {\n      ...UltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UnlinkUltimateCloud {\n    unlinkUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation UnlinkUltimateCloud {\n    unlinkUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddUltimateCloudLibrary($input: AddUltimateCloudLibraryInput!) {\n    addUltimateCloudLibrary(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation AddUltimateCloudLibrary($input: AddUltimateCloudLibraryInput!) {\n    addUltimateCloudLibrary(input: $input) {\n      ...UltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CloudSyncStateFields on LibraryCloudSyncState {\n    libraryId\n    mode\n    accountUserId\n    downloadSourceId\n    lastRunAt\n    requested\n    running {\n      phase\n      done\n      total\n    }\n    matched\n    uploaded\n    downloaded\n    localOnly\n    failed\n    errorCode\n    failures {\n      title\n      path\n      reason\n    }\n    includeVideos\n  }\n"): (typeof documents)["\n  fragment CloudSyncStateFields on LibraryCloudSyncState {\n    libraryId\n    mode\n    accountUserId\n    downloadSourceId\n    lastRunAt\n    requested\n    running {\n      phase\n      done\n      total\n    }\n    matched\n    uploaded\n    downloaded\n    localOnly\n    failed\n    errorCode\n    failures {\n      title\n      path\n      reason\n    }\n    includeVideos\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CloudSyncs {\n    cloudSyncs {\n      ...CloudSyncStateFields\n    }\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    serverInfo {\n      capabilities\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n        videos\n      }\n    }\n  }\n"): (typeof documents)["\n  query CloudSyncs {\n    cloudSyncs {\n      ...CloudSyncStateFields\n    }\n    ultimateCloudAccounts {\n      id\n      name\n      ownerFirstName\n      userId\n    }\n    serverInfo {\n      capabilities\n    }\n    ultimateCloud {\n      plus {\n        available\n        extensionId\n        videos\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetLibraryCloudSync($libraryId: ID!, $input: SetLibraryCloudSyncInput!) {\n    setLibraryCloudSync(libraryId: $libraryId, input: $input) {\n      ...CloudSyncStateFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetLibraryCloudSync($libraryId: ID!, $input: SetLibraryCloudSyncInput!) {\n    setLibraryCloudSync(libraryId: $libraryId, input: $input) {\n      ...CloudSyncStateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SyncLibraryWithCloud($libraryId: ID!) {\n    syncLibraryWithCloud(libraryId: $libraryId) {\n      ...CloudSyncStateFields\n    }\n  }\n"): (typeof documents)["\n  mutation SyncLibraryWithCloud($libraryId: ID!) {\n    syncLibraryWithCloud(libraryId: $libraryId) {\n      ...CloudSyncStateFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation TestS3Connection($input: S3ConnectionInput!) {\n    testS3Connection(input: $input) {\n      success\n      errorCode\n      audioFiles\n      truncated\n    }\n  }\n"): (typeof documents)["\n  mutation TestS3Connection($input: S3ConnectionInput!) {\n    testS3Connection(input: $input) {\n      success\n      errorCode\n      audioFiles\n      truncated\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query S3LibraryAvailability {\n    s3LibraryAvailability {\n      canCreate\n      errorCode\n    }\n  }\n"): (typeof documents)["\n  query S3LibraryAvailability {\n    s3LibraryAvailability {\n      canCreate\n      errorCode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BackupProviders($language: String) {\n    backupProviders(language: $language) {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query BackupProviders($language: String) {\n    backupProviders(language: $language) {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateS3Library($input: CreateS3LibraryInput!) {\n    createS3Library(input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation CreateS3Library($input: CreateS3LibraryInput!) {\n    createS3Library(input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RefreshUltimateCloud {\n    refreshUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation RefreshUltimateCloud {\n    refreshUltimateCloud {\n      ...UltimateCloudStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ResolvePreviousSqlite($input: ResolvePreviousSqliteInput!) {\n    resolvePreviousSqlite(input: $input) {\n      ...DatabaseStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation ResolvePreviousSqlite($input: ResolvePreviousSqliteInput!) {\n    resolvePreviousSqlite(input: $input) {\n      ...DatabaseStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DatabaseRecoveryFields on DatabaseRecoveryStatus {\n    supported\n    uncleanShutdown\n    uncleanShutdownStartedAt\n    lastRepairAcknowledged\n    autoRepair\n    lastRepair {\n      at\n      trigger\n      succeeded\n      method\n      backupDirectory\n      integrityErrors\n      fixedValues\n      lostRows\n      removedOrphans\n      error\n    }\n  }\n"): (typeof documents)["\n  fragment DatabaseRecoveryFields on DatabaseRecoveryStatus {\n    supported\n    uncleanShutdown\n    uncleanShutdownStartedAt\n    lastRepairAcknowledged\n    autoRepair\n    lastRepair {\n      at\n      trigger\n      succeeded\n      method\n      backupDirectory\n      integrityErrors\n      fixedValues\n      lostRows\n      removedOrphans\n      error\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query DatabaseRecovery {\n    databaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n"): (typeof documents)["\n  query DatabaseRecovery {\n    databaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CheckDatabase {\n    checkDatabase {\n      ok\n      readable\n      integrityErrors\n      invalidValues {\n        table\n        column\n        kind\n        rows\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation CheckDatabase {\n    checkDatabase {\n      ok\n      readable\n      integrityErrors\n      invalidValues {\n        table\n        column\n        kind\n        rows\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RequestDatabaseRepair {\n    requestDatabaseRepair {\n      restartRequired\n    }\n  }\n"): (typeof documents)["\n  mutation RequestDatabaseRepair {\n    requestDatabaseRepair {\n      restartRequired\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AcknowledgeDatabaseRecovery {\n    acknowledgeDatabaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n"): (typeof documents)["\n  mutation AcknowledgeDatabaseRecovery {\n    acknowledgeDatabaseRecovery {\n      ...DatabaseRecoveryFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment BackupJobFields on BackupJob {\n    id\n    backupId\n    backupName\n    status\n    trigger\n    snapshot\n    requestedAt\n    startedAt\n    finishedAt\n    files\n    copied\n    unchanged\n    versioned\n    skipped\n    failed\n    bytes\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n"): (typeof documents)["\n  fragment BackupJobFields on BackupJob {\n    id\n    backupId\n    backupName\n    status\n    trigger\n    snapshot\n    requestedAt\n    startedAt\n    finishedAt\n    files\n    copied\n    unchanged\n    versioned\n    skipped\n    failed\n    bytes\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment BackupDestinationFields on BackupDestinationInfo {\n    id\n    name\n    kind\n    location\n    backups\n    createdAt\n  }\n"): (typeof documents)["\n  fragment BackupDestinationFields on BackupDestinationInfo {\n    id\n    name\n    kind\n    location\n    backups\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment BackupFields on BackupDefinition {\n    id\n    name\n    destination {\n      id\n      name\n      kind\n    }\n    scope\n    items {\n      id\n      name\n    }\n    includeUserData\n    includeServer\n    schedule\n    intervalHours\n    timeOfDay\n    dayOfWeek\n    timeZone\n    retentionDays\n    enabled\n    folder\n    createdAt\n    nextRunAt\n    lastRun {\n      ...BackupJobFields\n    }\n  }\n"): (typeof documents)["\n  fragment BackupFields on BackupDefinition {\n    id\n    name\n    destination {\n      id\n      name\n      kind\n    }\n    scope\n    items {\n      id\n      name\n    }\n    includeUserData\n    includeServer\n    schedule\n    intervalHours\n    timeOfDay\n    dayOfWeek\n    timeZone\n    retentionDays\n    enabled\n    folder\n    createdAt\n    nextRunAt\n    lastRun {\n      ...BackupJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment RestoreJobFields on RestoreJobInfo {\n    id\n    backupName\n    snapshot\n    status\n    files\n    userData\n    filesTotal\n    restored\n    identical\n    renamed\n    filesFailed\n    ratings\n    playCounts\n    plays\n    playlists\n    unmatched\n    requestedAt\n    finishedAt\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n"): (typeof documents)["\n  fragment RestoreJobFields on RestoreJobInfo {\n    id\n    backupName\n    snapshot\n    status\n    files\n    userData\n    filesTotal\n    restored\n    identical\n    renamed\n    filesFailed\n    ratings\n    playCounts\n    plays\n    playlists\n    unmatched\n    requestedAt\n    finishedAt\n    errorCode\n    failures {\n      path\n      code\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment BackupGuestFields on BackupGuest {\n    peerId\n    name\n    folder\n    usedBytes\n    quotaBytes\n    revoked\n    lastSeenAt\n  }\n"): (typeof documents)["\n  fragment BackupGuestFields on BackupGuest {\n    peerId\n    name\n    folder\n    usedBytes\n    quotaBytes\n    revoked\n    lastSeenAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BackupsPage {\n    backupDestinations {\n      ...BackupDestinationFields\n    }\n    backups {\n      ...BackupFields\n    }\n    restoreJobs {\n      ...RestoreJobFields\n    }\n    backupGuests {\n      ...BackupGuestFields\n    }\n    serverInfo {\n      capabilities\n    }\n  }\n"): (typeof documents)["\n  query BackupsPage {\n    backupDestinations {\n      ...BackupDestinationFields\n    }\n    backups {\n      ...BackupFields\n    }\n    restoreJobs {\n      ...RestoreJobFields\n    }\n    backupGuests {\n      ...BackupGuestFields\n    }\n    serverInfo {\n      capabilities\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BackupsOverview {\n    backups {\n      id\n      name\n      enabled\n      schedule\n      nextRunAt\n      lastRun {\n        id\n        status\n        finishedAt\n        requestedAt\n      }\n    }\n  }\n"): (typeof documents)["\n  query BackupsOverview {\n    backups {\n      id\n      name\n      enabled\n      schedule\n      nextRunAt\n      lastRun {\n        id\n        status\n        finishedAt\n        requestedAt\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BackupOptions {\n    libraries {\n      id\n      name\n      disabled\n      personal\n      sources {\n        id\n        kind\n        location\n      }\n    }\n    playlists {\n      id\n      name\n      trackCount\n      owner {\n        id\n        name\n      }\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n  }\n"): (typeof documents)["\n  query BackupOptions {\n    libraries {\n      id\n      name\n      disabled\n      personal\n      sources {\n        id\n        kind\n        location\n      }\n    }\n    playlists {\n      id\n      name\n      trackCount\n      owner {\n        id\n        name\n      }\n    }\n    users {\n      id\n      userName\n      displayName\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BackupAlbumSearch($search: String!) {\n    albums(search: $search, first: 20) {\n      items {\n        id\n        title\n        year\n        artist {\n          name\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query BackupAlbumSearch($search: String!) {\n    albums(search: $search, first: 20) {\n      items {\n        id\n        title\n        year\n        artist {\n          name\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BackupRuns($backupId: ID!) {\n    backupRuns(backupId: $backupId) {\n      ...BackupJobFields\n    }\n  }\n"): (typeof documents)["\n  query BackupRuns($backupId: ID!) {\n    backupRuns(backupId: $backupId) {\n      ...BackupJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription BackupJobUpdated {\n    backupJobUpdated {\n      ...BackupJobFields\n    }\n  }\n"): (typeof documents)["\n  subscription BackupJobUpdated {\n    backupJobUpdated {\n      ...BackupJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription RestoreJobUpdated {\n    restoreJobUpdated {\n      ...RestoreJobFields\n    }\n  }\n"): (typeof documents)["\n  subscription RestoreJobUpdated {\n    restoreJobUpdated {\n      ...RestoreJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateBackupDestination($input: CreateBackupDestinationInput!) {\n    createBackupDestination(input: $input) {\n      ...BackupDestinationFields\n    }\n  }\n"): (typeof documents)["\n  mutation CreateBackupDestination($input: CreateBackupDestinationInput!) {\n    createBackupDestination(input: $input) {\n      ...BackupDestinationFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation TestBackupDestination($id: ID!) {\n    testBackupDestination(id: $id) {\n      success\n      errorCode\n    }\n  }\n"): (typeof documents)["\n  mutation TestBackupDestination($id: ID!) {\n    testBackupDestination(id: $id) {\n      success\n      errorCode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteBackupDestination($id: ID!) {\n    deleteBackupDestination(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteBackupDestination($id: ID!) {\n    deleteBackupDestination(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateBackup($input: CreateBackupInput!) {\n    createBackup(input: $input) {\n      ...BackupFields\n    }\n  }\n"): (typeof documents)["\n  mutation CreateBackup($input: CreateBackupInput!) {\n    createBackup(input: $input) {\n      ...BackupFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateBackup($id: ID!, $input: UpdateBackupInput!) {\n    updateBackup(id: $id, input: $input) {\n      ...BackupFields\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateBackup($id: ID!, $input: UpdateBackupInput!) {\n    updateBackup(id: $id, input: $input) {\n      ...BackupFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteBackup($id: ID!) {\n    deleteBackup(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteBackup($id: ID!) {\n    deleteBackup(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RunBackup($id: ID!) {\n    runBackup(id: $id) {\n      ...BackupJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation RunBackup($id: ID!) {\n    runBackup(id: $id) {\n      ...BackupJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelBackupRun($id: ID!) {\n    cancelBackupRun(id: $id) {\n      ...BackupJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation CancelBackupRun($id: ID!) {\n    cancelBackupRun(id: $id) {\n      ...BackupJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateBackupInvitation($input: CreateBackupInvitationInput!) {\n    createBackupInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n"): (typeof documents)["\n  mutation CreateBackupInvitation($input: CreateBackupInvitationInput!) {\n    createBackupInvitation(input: $input) {\n      link\n      expiresAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query StoredBackups($destinationId: ID!) {\n    storedBackups(destinationId: $destinationId) {\n      folder\n      id\n      name\n      scope\n      machine\n      arcanistVersion\n      updatedAt\n      snapshots {\n        name\n        createdAt\n        files\n        bytes\n        userData\n        server\n      }\n      libraries {\n        folder\n        name\n        sourceId\n      }\n    }\n  }\n"): (typeof documents)["\n  query StoredBackups($destinationId: ID!) {\n    storedBackups(destinationId: $destinationId) {\n      folder\n      id\n      name\n      scope\n      machine\n      arcanistVersion\n      updatedAt\n      snapshots {\n        name\n        createdAt\n        files\n        bytes\n        userData\n        server\n      }\n      libraries {\n        folder\n        name\n        sourceId\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query BackupSnapshotContents($destinationId: ID!, $folder: String!, $snapshot: String!) {\n    backupSnapshotContents(destinationId: $destinationId, folder: $folder, snapshot: $snapshot) {\n      libraries {\n        folder\n        name\n        files\n        bytes\n      }\n      albums {\n        id\n        title\n        artist\n        year\n        paths\n      }\n      playlists {\n        owner\n        name\n        tracks\n        paths\n      }\n      users {\n        userName\n        displayName\n        ratings\n        plays\n        playlists\n        userId\n      }\n    }\n  }\n"): (typeof documents)["\n  query BackupSnapshotContents($destinationId: ID!, $folder: String!, $snapshot: String!) {\n    backupSnapshotContents(destinationId: $destinationId, folder: $folder, snapshot: $snapshot) {\n      libraries {\n        folder\n        name\n        files\n        bytes\n      }\n      albums {\n        id\n        title\n        artist\n        year\n        paths\n      }\n      playlists {\n        owner\n        name\n        tracks\n        paths\n      }\n      users {\n        userName\n        displayName\n        ratings\n        plays\n        playlists\n        userId\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartRestore($input: StartRestoreInput!) {\n    startRestore(input: $input) {\n      ...RestoreJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation StartRestore($input: StartRestoreInput!) {\n    startRestore(input: $input) {\n      ...RestoreJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelRestore($id: ID!) {\n    cancelRestore(id: $id) {\n      ...RestoreJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation CancelRestore($id: ID!) {\n    cancelRestore(id: $id) {\n      ...RestoreJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ServerAudioStatusFields on ServerAudioStatus {\n    enabled\n    available\n    unavailableReason\n    devices {\n      id\n      name\n      isDefault\n      sampleRate\n      channels\n    }\n    deviceId\n    device\n    deviceError\n    name\n    customName\n    volume\n    muted\n    connectAccounts\n  }\n"): (typeof documents)["\n  fragment ServerAudioStatusFields on ServerAudioStatus {\n    enabled\n    available\n    unavailableReason\n    devices {\n      id\n      name\n      isDefault\n      sampleRate\n      channels\n    }\n    deviceId\n    device\n    deviceError\n    name\n    customName\n    volume\n    muted\n    connectAccounts\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ServerAudio {\n    serverAudio {\n      ...ServerAudioStatusFields\n    }\n  }\n"): (typeof documents)["\n  query ServerAudio {\n    serverAudio {\n      ...ServerAudioStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetServerAudioSettings($input: ServerAudioSettingsInput!) {\n    setServerAudioSettings(input: $input) {\n      ...ServerAudioStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetServerAudioSettings($input: ServerAudioSettingsInput!) {\n    setServerAudioSettings(input: $input) {\n      ...ServerAudioStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation TestServerAudio {\n    testServerAudio\n  }\n"): (typeof documents)["\n  mutation TestServerAudio {\n    testServerAudio\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query StorageUsage($refresh: Boolean!) {\n    storageUsage(refresh: $refresh) {\n      dataDirectory\n      arcanistBytes\n      musicBytes\n      measuredAt\n      parts {\n        kind\n        bytes\n      }\n      disk {\n        totalBytes\n        freeBytes\n      }\n      database {\n        provider\n        version\n        sizeBytes\n        tables {\n          name\n          rows\n        }\n      }\n      catalog {\n        libraries\n        tracks\n        albums\n        artists\n        files\n        missingFiles\n        playlists\n        users\n        plays\n        ratings\n      }\n      libraries {\n        id\n        name\n        kind\n        files\n        bytes\n      }\n    }\n  }\n"): (typeof documents)["\n  query StorageUsage($refresh: Boolean!) {\n    storageUsage(refresh: $refresh) {\n      dataDirectory\n      arcanistBytes\n      musicBytes\n      measuredAt\n      parts {\n        kind\n        bytes\n      }\n      disk {\n        totalBytes\n        freeBytes\n      }\n      database {\n        provider\n        version\n        sizeBytes\n        tables {\n          name\n          rows\n        }\n      }\n      catalog {\n        libraries\n        tracks\n        albums\n        artists\n        files\n        missingFiles\n        playlists\n        users\n        plays\n        ratings\n      }\n      libraries {\n        id\n        name\n        kind\n        files\n        bytes\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment AiStatusFields on AiStatus {\n    enabled\n    activity\n    songsPerMinute\n    lastAnalyzedAt\n    error\n    maxThreads\n    progress {\n      analysisVersion\n      analyzed\n      pending\n      failed\n    }\n    settings {\n      threads\n      pauseWhileScanning\n      pauseWhileStreaming\n      onDemandSources\n      shareServerStats\n    }\n  }\n"): (typeof documents)["\n  fragment AiStatusFields on AiStatus {\n    enabled\n    activity\n    songsPerMinute\n    lastAnalyzedAt\n    error\n    maxThreads\n    progress {\n      analysisVersion\n      analyzed\n      pending\n      failed\n    }\n    settings {\n      threads\n      pauseWhileScanning\n      pauseWhileStreaming\n      onDemandSources\n      shareServerStats\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AiStatus {\n    aiStatus {\n      ...AiStatusFields\n    }\n  }\n"): (typeof documents)["\n  query AiStatus {\n    aiStatus {\n      ...AiStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetAiSettings($input: SetAiSettingsInput!) {\n    setAiSettings(input: $input) {\n      ...AiStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetAiSettings($input: SetAiSettingsInput!) {\n    setAiSettings(input: $input) {\n      ...AiStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ReanalyzeTracks {\n    reanalyzeTracks {\n      ...AiStatusFields\n    }\n  }\n"): (typeof documents)["\n  mutation ReanalyzeTracks {\n    reanalyzeTracks {\n      ...AiStatusFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AiTrackSearch($search: String!) {\n    tracks(search: $search, first: 8) {\n      items {\n        id\n        title\n        durationMs\n        artists {\n          name\n          role\n        }\n        album {\n          title\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query AiTrackSearch($search: String!) {\n    tracks(search: $search, first: 8) {\n      items {\n        id\n        title\n        durationMs\n        artists {\n          name\n          role\n        }\n        album {\n          title\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment TrackAnalysisFields on TrackAnalysisResult {\n    trackId\n    status\n    stale\n    position\n    errorCode\n    analysisVersion\n    analyzedAt\n    durationSeconds\n    musicStart\n    musicEnd\n    tempo {\n      bpm\n      confidence\n      stable\n      beatsPerBar\n      firstBeat\n      firstDownbeat\n      beats\n      downbeats\n    }\n    loudness {\n      integratedLufs\n      range\n      truePeakDb\n    }\n    key {\n      tonic\n      mode\n      camelot\n      confidence\n    }\n    energy {\n      stepSeconds\n      values\n    }\n    vocals {\n      stepSeconds\n      presence\n    }\n    silences {\n      start\n      end\n      kind\n    }\n    fades {\n      fadeInEnd\n      fadeOutStart\n    }\n    sections {\n      start\n      end\n      label\n      name\n      energy\n      trend\n      occurrence\n    }\n    highlight {\n      start\n      end\n      confidence\n    }\n    mixPoints {\n      introEnd\n      outroStart\n      mixIn\n      mixOut\n    }\n    scratchCues {\n      t\n      duration\n      kind\n      isolation\n      strength\n    }\n  }\n"): (typeof documents)["\n  fragment TrackAnalysisFields on TrackAnalysisResult {\n    trackId\n    status\n    stale\n    position\n    errorCode\n    analysisVersion\n    analyzedAt\n    durationSeconds\n    musicStart\n    musicEnd\n    tempo {\n      bpm\n      confidence\n      stable\n      beatsPerBar\n      firstBeat\n      firstDownbeat\n      beats\n      downbeats\n    }\n    loudness {\n      integratedLufs\n      range\n      truePeakDb\n    }\n    key {\n      tonic\n      mode\n      camelot\n      confidence\n    }\n    energy {\n      stepSeconds\n      values\n    }\n    vocals {\n      stepSeconds\n      presence\n    }\n    silences {\n      start\n      end\n      kind\n    }\n    fades {\n      fadeInEnd\n      fadeOutStart\n    }\n    sections {\n      start\n      end\n      label\n      name\n      energy\n      trend\n      occurrence\n    }\n    highlight {\n      start\n      end\n      confidence\n    }\n    mixPoints {\n      introEnd\n      outroStart\n      mixIn\n      mixOut\n    }\n    scratchCues {\n      t\n      duration\n      kind\n      isolation\n      strength\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query TrackAnalysis($trackId: ID!) {\n    trackAnalysis(\n      trackId: $trackId\n      include: \"beats,energy,vocals,sections,silences,cues,loudness,key\"\n    ) {\n      ...TrackAnalysisFields\n    }\n  }\n"): (typeof documents)["\n  query TrackAnalysis($trackId: ID!) {\n    trackAnalysis(\n      trackId: $trackId\n      include: \"beats,energy,vocals,sections,silences,cues,loudness,key\"\n    ) {\n      ...TrackAnalysisFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PrioritizeTrackAnalysis($trackId: ID!) {\n    prioritizeTrackAnalysis(trackId: $trackId) {\n      ...TrackAnalysisFields\n    }\n  }\n"): (typeof documents)["\n  mutation PrioritizeTrackAnalysis($trackId: ID!) {\n    prioritizeTrackAnalysis(trackId: $trackId) {\n      ...TrackAnalysisFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UploadLog($input: UploadLogInput) {\n    uploads(input: $input) {\n      totalCount\n      active\n      nextCursor\n      items {\n        id\n        origin\n        source\n        status\n        name\n        size\n        libraryId\n        libraryName\n        userId\n        userName\n        path\n        errorCode\n        createdAt\n        updatedAt\n        track {\n          id\n          title\n          artists {\n            name\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query UploadLog($input: UploadLogInput) {\n    uploads(input: $input) {\n      totalCount\n      active\n      nextCursor\n      items {\n        id\n        origin\n        source\n        status\n        name\n        size\n        libraryId\n        libraryName\n        userId\n        userName\n        path\n        errorCode\n        createdAt\n        updatedAt\n        track {\n          id\n          title\n          artists {\n            name\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query UploadLibraries {\n    libraries {\n      id\n      name\n      canUpload\n      virtual\n    }\n  }\n"): (typeof documents)["\n  query UploadLibraries {\n    libraries {\n      id\n      name\n      canUpload\n      virtual\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment OpenSourceModeFields on OpenSourceMode {\n    enabled\n    setByEnvironment\n    edition\n    components {\n      kind\n      id\n      name\n      license\n      active\n    }\n  }\n"): (typeof documents)["\n  fragment OpenSourceModeFields on OpenSourceMode {\n    enabled\n    setByEnvironment\n    edition\n    components {\n      kind\n      id\n      name\n      license\n      active\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query OpenSourceMode {\n    openSourceMode {\n      ...OpenSourceModeFields\n    }\n  }\n"): (typeof documents)["\n  query OpenSourceMode {\n    openSourceMode {\n      ...OpenSourceModeFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetOpenSourceMode($input: SetOpenSourceModeInput!) {\n    setOpenSourceMode(input: $input) {\n      ...OpenSourceModeFields\n    }\n  }\n"): (typeof documents)["\n  mutation SetOpenSourceMode($input: SetOpenSourceModeInput!) {\n    setOpenSourceMode(input: $input) {\n      ...OpenSourceModeFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MigrationCodeInfoFields on MigrationCodeInfo {\n    id\n    createdAt\n    expiresAt\n    revokedAt\n    lastUsedAt\n    lastUsedBy\n    active\n  }\n"): (typeof documents)["\n  fragment MigrationCodeInfoFields on MigrationCodeInfo {\n    id\n    createdAt\n    expiresAt\n    revokedAt\n    lastUsedAt\n    lastUsedBy\n    active\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MigrationCodes {\n    migrationCodes {\n      ...MigrationCodeInfoFields\n    }\n  }\n"): (typeof documents)["\n  query MigrationCodes {\n    migrationCodes {\n      ...MigrationCodeInfoFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateMigrationCode {\n    createMigrationCode {\n      id\n      code\n      expiresAt\n      addresses\n      p2PLink\n    }\n  }\n"): (typeof documents)["\n  mutation CreateMigrationCode {\n    createMigrationCode {\n      id\n      code\n      expiresAt\n      addresses\n      p2PLink\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RevokeMigrationCode($id: ID!) {\n    revokeMigrationCode(id: $id)\n  }\n"): (typeof documents)["\n  mutation RevokeMigrationCode($id: ID!) {\n    revokeMigrationCode(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ArcanistServers {\n    arcanistServers {\n      name\n      url\n      nodeId\n      via\n    }\n  }\n"): (typeof documents)["\n  query ArcanistServers {\n    arcanistServers {\n      name\n      url\n      nodeId\n      via\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ArcanistSourceAnalysisFields on ArcanistSourceAnalysis {\n    serverName\n    version\n    viaP2P\n    libraries {\n      id\n      name\n      visibleToAll\n      files\n      bytes\n      tracks\n      sameName\n    }\n    users {\n      id\n      userName\n      displayName\n      role\n      isDisabled\n      hasPassword\n      secondFactor\n      exists\n    }\n    extensions {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    players {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    defaultPlayer\n  }\n"): (typeof documents)["\n  fragment ArcanistSourceAnalysisFields on ArcanistSourceAnalysis {\n    serverName\n    version\n    viaP2P\n    libraries {\n      id\n      name\n      visibleToAll\n      files\n      bytes\n      tracks\n      sameName\n    }\n    users {\n      id\n      userName\n      displayName\n      role\n      isDisabled\n      hasPassword\n      secondFactor\n      exists\n    }\n    extensions {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    players {\n      id\n      name\n      version\n      enabled\n      builtIn\n      openSource\n      installed\n      available\n    }\n    defaultPlayer\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query AnalyzeArcanistServer($input: ArcanistSourceInput!) {\n    analyzeArcanistServer(input: $input) {\n      ...ArcanistSourceAnalysisFields\n    }\n  }\n"): (typeof documents)["\n  query AnalyzeArcanistServer($input: ArcanistSourceInput!) {\n    analyzeArcanistServer(input: $input) {\n      ...ArcanistSourceAnalysisFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ArcanistImportJobFields on ArcanistImportJob {\n    id\n    sourceName\n    sourceVersion\n    status\n    createdAt\n    finishedAt\n    errorCode\n    libraries\n    usersCreated\n    usersMapped\n    librariesCreated\n    settingsApplied\n    extensionsInstalled\n    playersInstalled\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    bytesTotal\n    copiedBytes\n    ratings\n    playCounts\n    plays\n    playlists\n    wishes\n    unmatched\n    canRetry\n    failures {\n      path\n      reason\n    }\n  }\n"): (typeof documents)["\n  fragment ArcanistImportJobFields on ArcanistImportJob {\n    id\n    sourceName\n    sourceVersion\n    status\n    createdAt\n    finishedAt\n    errorCode\n    libraries\n    usersCreated\n    usersMapped\n    librariesCreated\n    settingsApplied\n    extensionsInstalled\n    playersInstalled\n    filesTotal\n    filesCopied\n    filesPresent\n    filesFailed\n    bytesTotal\n    copiedBytes\n    ratings\n    playCounts\n    plays\n    playlists\n    wishes\n    unmatched\n    canRetry\n    failures {\n      path\n      reason\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ArcanistImports {\n    arcanistImports {\n      ...ArcanistImportJobFields\n    }\n  }\n"): (typeof documents)["\n  query ArcanistImports {\n    arcanistImports {\n      ...ArcanistImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartArcanistImport($input: StartArcanistImportInput!) {\n    startArcanistImport(input: $input) {\n      ...ArcanistImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation StartArcanistImport($input: StartArcanistImportInput!) {\n    startArcanistImport(input: $input) {\n      ...ArcanistImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelArcanistImport($id: ID!) {\n    cancelArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation CancelArcanistImport($id: ID!) {\n    cancelArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RetryArcanistImport($id: ID!) {\n    retryArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n"): (typeof documents)["\n  mutation RetryArcanistImport($id: ID!) {\n    retryArcanistImport(id: $id) {\n      ...ArcanistImportJobFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteArcanistImport($id: ID!) {\n    deleteArcanistImport(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteArcanistImport($id: ID!) {\n    deleteArcanistImport(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LyricsTiming {\n    lyricsTiming {\n      withLyrics\n      timed\n      aligned\n      untimed\n      waiting\n      extensionId\n      extension\n    }\n  }\n"): (typeof documents)["\n  query LyricsTiming {\n    lyricsTiming {\n      withLyrics\n      timed\n      aligned\n      untimed\n      waiting\n      extensionId\n      extension\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment VideoClipFields on VideoClip {\n    id\n    title\n    artist\n    durationMs\n    width\n    height\n    isLive\n    artworkId\n    libraryId\n    path\n    trackId\n    recordingId\n    linkMethod\n    linkLocked\n    sync\n    syncMethod\n    manualOffsetMs\n    coverage\n    audioMode\n    streamUrl\n    trackAudioUrl\n    videoAudioUrl\n    hlsUrl\n    versions {\n      name\n      height\n      width\n      bitRate\n      codec\n      prepared\n    }\n    addedAt\n    canManage\n    song {\n      id\n      title\n      artist\n      albumId\n      album\n      year\n      artworkId\n      durationMs\n    }\n  }\n"): (typeof documents)["\n  fragment VideoClipFields on VideoClip {\n    id\n    title\n    artist\n    durationMs\n    width\n    height\n    isLive\n    artworkId\n    libraryId\n    path\n    trackId\n    recordingId\n    linkMethod\n    linkLocked\n    sync\n    syncMethod\n    manualOffsetMs\n    coverage\n    audioMode\n    streamUrl\n    trackAudioUrl\n    videoAudioUrl\n    hlsUrl\n    versions {\n      name\n      height\n      width\n      bitRate\n      codec\n      prepared\n    }\n    addedAt\n    canManage\n    song {\n      id\n      title\n      artist\n      albumId\n      album\n      year\n      artworkId\n      durationMs\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MusicVideos($input: MusicVideosInput) {\n    musicVideos(input: $input) {\n      items {\n        ...VideoClipFields\n      }\n      nextCursor\n      totalCount\n    }\n  }\n"): (typeof documents)["\n  query MusicVideos($input: MusicVideosInput) {\n    musicVideos(input: $input) {\n      items {\n        ...VideoClipFields\n      }\n      nextCursor\n      totalCount\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MusicVideoSyncOverview($libraryId: ID) {\n    musicVideoSyncOverview(libraryId: $libraryId) {\n      available\n      extensionName\n      failing\n      paused\n      total\n      synced\n      manual\n      syncing\n      unsynced\n      notSyncable\n      progress\n      problems\n    }\n    musicVideoSyncQueue(libraryId: $libraryId) {\n      current {\n        videoId\n        title\n        artist\n        stage\n        progress\n        startedAt\n        idleSeconds\n      }\n      problems {\n        videoId\n        title\n        artist\n        problem\n        message\n        attempts\n        failedAt\n        retryAt\n      }\n    }\n  }\n"): (typeof documents)["\n  query MusicVideoSyncOverview($libraryId: ID) {\n    musicVideoSyncOverview(libraryId: $libraryId) {\n      available\n      extensionName\n      failing\n      paused\n      total\n      synced\n      manual\n      syncing\n      unsynced\n      notSyncable\n      progress\n      problems\n    }\n    musicVideoSyncQueue(libraryId: $libraryId) {\n      current {\n        videoId\n        title\n        artist\n        stage\n        progress\n        startedAt\n        idleSeconds\n      }\n      problems {\n        videoId\n        title\n        artist\n        problem\n        message\n        attempts\n        failedAt\n        retryAt\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RetryMusicVideoSync($videoId: ID) {\n    retryMusicVideoSync(videoId: $videoId)\n  }\n"): (typeof documents)["\n  mutation RetryMusicVideoSync($videoId: ID) {\n    retryMusicVideoSync(videoId: $videoId)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SkipMusicVideoSync($id: ID!) {\n    skipMusicVideoSync(id: $id)\n  }\n"): (typeof documents)["\n  mutation SkipMusicVideoSync($id: ID!) {\n    skipMusicVideoSync(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MusicVideoLyrics($id: ID!) {\n    musicVideoLyrics(id: $id) {\n      sync\n      pending\n      lines {\n        startMs\n        endMs\n        text\n      }\n    }\n  }\n"): (typeof documents)["\n  query MusicVideoLyrics($id: ID!) {\n    musicVideoLyrics(id: $id) {\n      sync\n      pending\n      lines {\n        startMs\n        endMs\n        text\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyCloudVideoSupport {\n    serverInfo {\n      features\n    }\n  }\n"): (typeof documents)["\n  query MyCloudVideoSupport {\n    serverInfo {\n      features\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UploadVideosToMyCloud($input: UploadVideosToMyCloudInput!) {\n    uploadVideosToMyCloud(input: $input) {\n      id\n      videoId\n      status\n      errorCode\n    }\n  }\n"): (typeof documents)["\n  mutation UploadVideosToMyCloud($input: UploadVideosToMyCloudInput!) {\n    uploadVideosToMyCloud(input: $input) {\n      id\n      videoId\n      status\n      errorCode\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyCloudVideoUploads {\n    myUploads(first: 50) {\n      items {\n        id\n        videoId\n        status\n        errorCode\n      }\n    }\n  }\n"): (typeof documents)["\n  query MyCloudVideoUploads {\n    myUploads(first: 50) {\n      items {\n        id\n        videoId\n        status\n        errorCode\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MusicVideo($id: ID!) {\n    musicVideo(id: $id) {\n      ...VideoClipFields\n      segments {\n        videoStartMs\n        videoEndMs\n        source\n        trackStartMs\n        rate\n        similarity\n      }\n    }\n  }\n"): (typeof documents)["\n  query MusicVideo($id: ID!) {\n    musicVideo(id: $id) {\n      ...VideoClipFields\n      segments {\n        videoStartMs\n        videoEndMs\n        source\n        trackStartMs\n        rate\n        similarity\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation LinkMusicVideo($id: ID!, $trackId: ID) {\n    linkMusicVideo(id: $id, trackId: $trackId) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation LinkMusicVideo($id: ID!, $trackId: ID) {\n    linkMusicVideo(id: $id, trackId: $trackId) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UnlockMusicVideo($id: ID!) {\n    unlockMusicVideo(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation UnlockMusicVideo($id: ID!) {\n    unlockMusicVideo(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetMusicVideoLive($id: ID!, $live: Boolean!) {\n    setMusicVideoLive(id: $id, live: $live) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation SetMusicVideoLive($id: ID!, $live: Boolean!) {\n    setMusicVideoLive(id: $id, live: $live) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RealignMusicVideo($id: ID!) {\n    realignMusicVideo(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation RealignMusicVideo($id: ID!) {\n    realignMusicVideo(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetMusicVideoSyncOffset($id: ID!, $offsetMs: Int) {\n    setMusicVideoSyncOffset(id: $id, offsetMs: $offsetMs) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation SetMusicVideoSyncOffset($id: ID!, $offsetMs: Int) {\n    setMusicVideoSyncOffset(id: $id, offsetMs: $offsetMs) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query VideoSongStream($id: ID!) {\n    track(id: $id) {\n      id\n      streamUrl\n    }\n  }\n"): (typeof documents)["\n  query VideoSongStream($id: ID!) {\n    track(id: $id) {\n      id\n      streamUrl\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteMusicVideo($id: ID!) {\n    deleteMusicVideo(id: $id)\n  }\n"): (typeof documents)["\n  mutation DeleteMusicVideo($id: ID!) {\n    deleteMusicVideo(id: $id)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query VideoSettings {\n    videoSettings {\n      defaultAudio\n      cacheMaxBytes\n      cacheMaxAgeDays\n      prepareLibraryIds\n      prepareHeights\n      prepareWhenPlayed\n      cacheBytes\n      preparedBytes\n      videos\n      linked\n      aligned\n      pending\n      syncAvailable\n    }\n  }\n"): (typeof documents)["\n  query VideoSettings {\n    videoSettings {\n      defaultAudio\n      cacheMaxBytes\n      cacheMaxAgeDays\n      prepareLibraryIds\n      prepareHeights\n      prepareWhenPlayed\n      cacheBytes\n      preparedBytes\n      videos\n      linked\n      aligned\n      pending\n      syncAvailable\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetVideoSettings($input: VideoSettingsInput!) {\n    setVideoSettings(input: $input) {\n      defaultAudio\n    }\n  }\n"): (typeof documents)["\n  mutation SetVideoSettings($input: VideoSettingsInput!) {\n    setVideoSettings(input: $input) {\n      defaultAudio\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyVideoSettings {\n    myVideoSettings {\n      audio\n      serverDefault\n      effective\n    }\n  }\n"): (typeof documents)["\n  query MyVideoSettings {\n    myVideoSettings {\n      audio\n      serverDefault\n      effective\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SetMyVideoSettings($audio: VideoAudioMode) {\n    setMyVideoSettings(audio: $audio) {\n      audio\n      serverDefault\n      effective\n    }\n  }\n"): (typeof documents)["\n  mutation SetMyVideoSettings($audio: VideoAudioMode) {\n    setMyVideoSettings(audio: $audio) {\n      audio\n      serverDefault\n      effective\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LyricsDrafts($offset: Int, $first: Int) {\n    lyricsDrafts(offset: $offset, first: $first) {\n      totalCount\n      items {\n        trackId\n        title\n        artist\n        album\n        artworkId\n        durationMs\n        lines\n        uncertain\n        language\n        createdAt\n        updatedAt\n        editedBy\n      }\n    }\n  }\n"): (typeof documents)["\n  query LyricsDrafts($offset: Int, $first: Int) {\n    lyricsDrafts(offset: $offset, first: $first) {\n      totalCount\n      items {\n        trackId\n        title\n        artist\n        album\n        artworkId\n        durationMs\n        lines\n        uncertain\n        language\n        createdAt\n        updatedAt\n        editedBy\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LyricsReview($trackId: ID!) {\n    track(id: $trackId) {\n      id\n      title\n      durationMs\n      streamUrl\n      artworkId\n      artists {\n        name\n        role\n      }\n      album {\n        title\n      }\n    }\n    lyricsTranscription(trackId: $trackId) {\n      ...LyricsTranscriptionFields\n    }\n  }\n"): (typeof documents)["\n  query LyricsReview($trackId: ID!) {\n    track(id: $trackId) {\n      id\n      title\n      durationMs\n      streamUrl\n      artworkId\n      artists {\n        name\n        role\n      }\n      album {\n        title\n      }\n    }\n    lyricsTranscription(trackId: $trackId) {\n      ...LyricsTranscriptionFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment LyricsTranscriptionFields on LyricsTranscriptionStatus {\n    trackId\n    state\n    reason\n    canRequest\n    canReview\n    draft {\n      language\n      model\n      createdAt\n      updatedAt\n      editedBy\n      lines {\n        timeMs\n        text\n        confidence\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment LyricsTranscriptionFields on LyricsTranscriptionStatus {\n    trackId\n    state\n    reason\n    canRequest\n    canReview\n    draft {\n      language\n      model\n      createdAt\n      updatedAt\n      editedBy\n      lines {\n        timeMs\n        text\n        confidence\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SaveLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]!) {\n    saveLyricsDraft(trackId: $trackId, lines: $lines) {\n      ...LyricsTranscriptionFields\n    }\n  }\n"): (typeof documents)["\n  mutation SaveLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]!) {\n    saveLyricsDraft(trackId: $trackId, lines: $lines) {\n      ...LyricsTranscriptionFields\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AcceptLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]) {\n    acceptLyricsDraft(trackId: $trackId, lines: $lines) {\n      trackId\n      source\n    }\n  }\n"): (typeof documents)["\n  mutation AcceptLyricsDraft($trackId: ID!, $lines: [LyricsLineInput!]) {\n    acceptLyricsDraft(trackId: $trackId, lines: $lines) {\n      trackId\n      source\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DiscardLyricsDraft($trackId: ID!, $again: Boolean) {\n    discardLyricsDraft(trackId: $trackId, again: $again) {\n      ...LyricsTranscriptionFields\n    }\n  }\n"): (typeof documents)["\n  mutation DiscardLyricsDraft($trackId: ID!, $again: Boolean) {\n    discardLyricsDraft(trackId: $trackId, again: $again) {\n      ...LyricsTranscriptionFields\n    }\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;