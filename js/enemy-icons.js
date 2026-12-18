/**
 * Enemy Icons Module
 * Fetches enemy position data and provides functions to display icons on the map.
 * Data format: { "unit_name": ["icon_type", [longitude, latitude]] }
 */

// Store the enemy positions data globally
window.enemyPositionsIcons = null;

/**
 * Mapping from icon types to their corresponding addToMap functions.
 * Each function receives: (lat, lng, rotation, flipX, flipY)
 */
const iconTypeToFunction = {
    'tank': addTankToMap,
    'parachute': addParachuteToMap,
    'special_forces': addSpecialForcesToMap,
    'artillery': addArtilleryToMap,
    'anchor': addMarinesToMap,
    'engineer': addEngineerToMap,
    'binoculars': addReconToMap,
    'fighter_jet': addAirToMap,
    'shield_rosguard': addRosguardToMap,
    'reserve': addBARSToMap,
    'volunteer': addVolunteerToMap,
    'shield': addCombinedArmsToMap,
    'infantry_fighting_vehicle': addMotorizedRifleToMap,
    'infantry': addOrcToMap
};

/**
 * SVG path definitions (without dimensions) for simple icons
 */
const svgPaths = {
    parachute: `<path fill="red" d="M15.314 20.415a.29.29 0 1 0 0 .58h.01c.066 0 .118-.04.135-.088l.02-.06l.001-.005a.22.22 0 0 1 .407 0l.002.005l.019.055a.16.16 0 0 0 .136.093h.23c.16 0 .29-.13.29-.29v-.009c.015-.143-.11-.281-.27-.281z"/><path d="M11.144 1.87A7.22 7.22 0 0 1 16.016 0a7.22 7.22 0 0 1 4.871 1.862q.665-.1 1.339-.1a7.5 7.5 0 0 1 2.313.36a7.05 7.05 0 0 1 3.518 2.6A5.906 5.906 0 0 1 32 10.795a5.7 5.7 0 0 1-.782 2.828a5.77 5.77 0 0 1-4.965 2.85a5.7 5.7 0 0 1-1.394-.174l-3.549 3.154v1.716a3.2 3.2 0 0 1-1.17 2.464v.166a2.61 2.61 0 0 1-1.031 2.09l-.208.438q.11.143.2.3l.307.288l.023.022l.023.023a2.29 2.29 0 0 1 .634 1.921l-.155 1.032a2.182 2.182 0 0 1-4.209.367l-.045-.126a2.8 2.8 0 0 1-.537-.385l-.891.275l-.053.017l-.054.013l-.274.064h-.246a2.147 2.147 0 0 1-2.081-2.674l-.446-.952a3.09 3.09 0 0 1 .548-3.574a3.2 3.2 0 0 1-.545-1.784v-1.791l-3.555-3.16a5.747 5.747 0 0 1-7.524-5.395A5.9 5.9 0 0 1 3.97 4.716A7.3 7.3 0 0 1 6.107 2.75a6.7 6.7 0 0 1 1.379-.622a7.6 7.6 0 0 1 2.329-.358h.064q.636.004 1.265.1m7.185.66A5.24 5.24 0 0 0 16.016 2a5.24 5.24 0 0 0-4.155 2.025c-.02.017-.05.06-.05.06c.058.43-.001 0-.001 0l1.1 7.92c-.052.01.051-.01 0 0c1.074-.22 2.014-.3 3.112-.305c1.037.001 2.072.1 3.09.298l1.098-7.913l.008-.003l-.022-.027l-.025-.03a5.24 5.24 0 0 0-1.842-1.495m-8.08 10.215L5.262 6.408v.006a4.08 4.08 0 0 0-3.24 4.32a3.747 3.747 0 0 0 3.74 3.75h.02a3.64 3.64 0 0 0 1.87-.51q.295-.175.675-.374c.42-.215 1.924-.855 1.924-.855M29.2 7.96a4.08 4.08 0 0 0-2.432-1.544c-.344.428-.007 0-.007 0l-4.988 6.337l.01.003v-.006c.901.33 1.773.737 2.605 1.216a3.7 3.7 0 0 0 1.872.508a3.75 3.75 0 0 0 3.748-3.748A4.08 4.08 0 0 0 29.2 7.96m-7.95 10.21l2.54-2.257a6 6 0 0 1-.411-.217a15 15 0 0 0-1.791-.875l-.513-.19q-.977-.36-1.994-.581v4.12zM8.555 15.762l2.691 2.393h1.695v-4.111q-.495.108-.981.25c-.935.276-1.842.638-2.71 1.082q-.328.17-.578.32zm9.706-.217v-1.661a14 14 0 0 0-2.244-.179q-1.136.005-2.256.184v1.656zm-.64 1.943q.348.156.64.4v-1.523h-4.5v1.78a2.76 2.76 0 0 1 2.03-.89h.7v-.005c.39-.002.774.08 1.13.238m-.83 1.818a.8.8 0 0 0-.3-.06v.01h-.7a.77.77 0 0 0-.77.78v.17a.14.14 0 0 0 .052.11a.47.47 0 0 0-.113.696l.004-.001a.47.47 0 0 0 .238.149a.846.846 0 0 0 .849.805h.18a1.03 1.03 0 0 0 1.028-.96h.002v-.11a.3.3 0 0 0 .01-.07v-.79a.78.78 0 0 0-.48-.729m-.74 3.16c-.413 0-.783-.186-1.03-.478v1.567h2.43v-.56a.38.38 0 0 1-.38-.38v-.4a1.53 1.53 0 0 1-.84.25zm1.4 1.97v-.44h-3.58a1.107 1.107 0 0 0-1.111 1.07c-.006.192.04.38.131.55l.52 1.11a.6.6 0 0 0 .331.274l.148.255a.15.15 0 0 1-.02.19l-.36.45a.13.13 0 0 0-.03.12a.15.15 0 0 0 .144.114h.036l1.26-.39a.1.1 0 0 0 .066-.108a.1.1 0 0 0-.016-.042l-.548-.915a.55.55 0 0 0-.022-.455l-.52-1.1h2.14l-.37.77a1.59 1.59 0 0 0 .25 1.73l.57.65a.57.57 0 0 0 .42.19h.029l.371.341c.041.033.07.079.08.13l.24.68a.17.17 0 0 0 .167.121a.18.18 0 0 0 .183-.15l.15-1a.26.26 0 0 0-.07-.21l-.6-.567a.56.56 0 0 0-.137-.274l-.57-.65a.44.44 0 0 1-.07-.51l.72-1.51l.011-.026l.004-.009l.006-.013a.45.45 0 0 0 .049-.222v-.15zm.69-2.071h.002a1.2 1.2 0 0 0 1.17-1.2v-.587a.625.625 0 1 0-.89-.028v.595c0 .082-.033.16-.09.218a.3.3 0 0 1-.218.092h-.443a1.5 1.5 0 0 1-.221.407v.503zm-3.5-.015v-.89h-.34a.31.31 0 0 1-.31-.31v-.884a.625.625 0 1 0-.89.418v.466a1.2 1.2 0 0 0 1.2 1.2z"/>`,
    special_forces: `
    <path d="M32 3C20.4 3 11 12.4 11 24c0 15.5 21 37 21 37s21-21.5 21-37C53 12.4 43.6 3 32 3z" fill="#2E4B34"/>
    <circle cx="32" cy="24" r="14.5" fill="#FFFFFF"/>
    <path fill="#101010" d="M30.6 16.6 L29.9 18.4 C27 17.6 23.6 18.2 21.4 20 C20.1 21 19.2 22.4 18.7 24 C20 23.2 21.7 22.9 23.3 23.4 C22.5 24.1 21.8 25 21.5 26 C22.9 25.5 24.4 25.5 25.8 26 C25.5 27 24.8 27.9 23.9 28.4 C25.6 28.65 27.3 28.15 28.6 27.2 C29.25 28.5 29.35 29.9 28.85 31.2 C29.85 30 30.3 28.5 30.15 27 L33.85 27 C33.7 28.5 34.15 30 35.15 31.2 C34.65 29.9 34.75 28.5 35.4 27.2 C36.7 28.15 38.4 28.65 40.1 28.4 C39.2 27.9 38.5 27 38.2 26 C39.6 25.5 41.1 25.5 42.5 26 C42.2 25 41.5 24.1 40.7 23.4 C42.3 22.9 44 23.2 45.3 24 C44.8 22.4 43.9 21 42.6 20 C40.4 18.2 37 17.6 34.1 18.4 L33.4 16.6 L32 18 Z"/>
    <path fill="#D22F2F" d="M32 31.8 L32.71 33.83 L34.85 33.87 L33.14 35.17 L33.76 37.23 L32 36 L30.24 37.23 L30.86 35.17 L29.15 33.87 L31.29 33.83 Z"/>`,
    artillery: `<path d="m472.7 22.8l-38.5 44.91L448 84.24l48-34.65zm-50.4 55.05L312.2 178.7l-25.3 8.1l-66.3 69.6l22.8 24.7l69.3-65.4l12.9-21.5L435.7 93.27zm-8.7 72.65l-19.9 25.6l10.3 13.4l26.6-19.6zm-32.4 37.1l-68.5 62.3l-16 3.6l-42.1 39.2l20.7 22.3l43.6-39.5l6.4-13.8l65.2-62.4zm-245.8 67.3c-26.6.3-52.06 25.8-52.33 52.4c-.33 17.8 9.08 34.4 24.53 43.3l23.6-7.6c-18-2.1-31.59-17.5-31.39-35.7c0-19.7 15.89-35.7 35.59-35.7c10-.2 19.5 3.8 26.4 11v-17c-8-4.7-17.1-11-26.4-10.7m44.5 8.2v78.5L120.5 365v23.5h145v-55.2l-65.4-70.2zM87.51 407.2l-43.29 43h13.47l11.54 8l35.57-27.3h107.6l11.5 19.3H245l6.1-19.3h23.4l97.3 28.2l9.6-8.9h16l-106.5-43zm-50.68 59.9l-20.85 22.1h62.55l-20.84-22.1zm187.07 0L203 489.2h62.9L245 467.1zm160.7 0l-19.3 22.1h61L407 467.1z"/>`,
    marines: `<path d="M32 3C20.4 3 11 12.4 11 24c0 15.5 21 37 21 37s21-21.5 21-37C53 12.4 43.6 3 32 3z" fill="green"/>
            <circle cx="32" cy="24" r="14.5" fill="#FFFFFF"/>
            <path d="M22.5 26.5c0-6 4.3-10 9.5-10s9.5 4 9.5 10v1.5h-19v-1.5z" fill="#1B3A5C"/>
            <rect x="20" y="27.5" width="24" height="3.2" rx="1.6" fill="#1B3A5C"/>
            <g stroke="#C9A227" stroke-width="1.8" fill="none" stroke-linecap="round">
                <circle cx="32" cy="33.5" r="1.4"/>
                <line x1="32" y1="35" x2="32" y2="38.5"/>
                <path d="M28.8 37.2c.6 1.8 1.8 2.6 3.2 2.6s2.6-.8 3.2-2.6"/>
            </g>`,
    engineer: `<path fill="currentColor" d="M1.05 21v-2.8q0-.825.425-1.55t1.175-1.1q1.275-.65 2.875-1.1T9.05 14t3.525.45t2.875 1.1q.75.375 1.175 1.1t.425 1.55V21zm2-2h12v-.8q0-.275-.137-.5t-.363-.35q-.9-.45-2.312-.9T9.05 16t-3.187.45t-2.313.9q-.225.125-.362.35t-.138.5zm3.175-7.175Q5.05 10.65 5.05 9H4.3V8h.75q0-1.125.55-2.025T7.05 4.55V6h1V4.15q.225-.075.475-.112T9.05 4t.525.038t.475.112V6h1V4.55q.9.525 1.45 1.425T13.05 8h.75v1h-.75q0 1.65-1.175 2.825T9.05 13t-2.825-1.175m4.238-1.412q.587-.588.587-1.413h-4q0 .825.588 1.413T9.05 11t1.413-.587M16.55 15l-.15-.75q-.15-.05-.287-.112t-.263-.188l-.7.25l-.5-.9l.55-.5v-.6l-.55-.5l.5-.9l.7.25q.1-.1.25-.175t.3-.125l.15-.75h1l.15.75q.15.05.3.125t.25.175l.7-.25l.5.9l-.55.5v.6l.55.5l-.5.9l-.7-.25q-.125.125-.262.188t-.288.112l-.15.75zm1.025-1.975q.225-.225.225-.525t-.225-.525t-.525-.225t-.525.225t-.225.525t.225.525t.525.225t.525-.225M18.85 10l-.2-1.05q-.225-.075-.413-.187T17.9 8.5l-1.05.35l-.7-1.2l.85-.75q-.05-.125-.05-.2v-.4q0-.075.05-.2l-.85-.75l.7-1.2l1.05.35q.15-.15.338-.263t.412-.187l.2-1.05h1.4l.2 1.05q.225.075.413.188t.337.262l1.05-.35l.7 1.2l-.85.75q.05.125.05.2v.4q0 .075-.05.2l.85.75l-.7 1.2l-1.05-.35q-.15.15-.337.263t-.413.187l-.2 1.05zm1.587-2.613q.363-.362.363-.887t-.363-.888t-.887-.362t-.888.363t-.362.887t.363.888t.887.362t.888-.363M9.05 19"/>`,
    binoculars: `<path fill="currentColor" d="M8.887 6.748c-.163 0-.337.016-.506.057c-.172.041-.582.165-.838.562l-.014.02l-.607 1.05c-.307.205-.534.46-.693.717l-.014.02l-2.572 4.65a4 4 0 0 0-.274.494l-.006.01A4 4 0 0 0 3 16a4 4 0 0 0 8 0v-1h2v1a4 4 0 1 0 7.635-1.67l-.004-.012a4 4 0 0 0-.274-.494l-2.572-4.65l-.014-.02a2.3 2.3 0 0 0-.693-.716l-.607-1.051l-.014-.02c-.256-.397-.667-.52-.838-.562a2.2 2.2 0 0 0-.664-.051a2 2 0 0 0-.68.156c-.184.081-.638.327-.754.889l-.007.037l-.14 1.1c-.22.283-.374.64-.374 1.064v1h-2v-1c0-.424-.154-.781-.373-1.064l-.14-1.1l-.008-.037c-.116-.562-.57-.808-.754-.889a2 2 0 0 0-.68-.156a2 2 0 0 0-.158-.006M7 14a2 2 0 1 1-1.838 1.209l.19-.342C5.712 14.344 6.316 14 7 14m10 0c.684 0 1.288.344 1.648.867l.19.342A2 2 0 1 1 17 14"/>`,
    air: `<path fill="currentColor" d="M528.2 270.8c-10.7-4.5-22.2-6.8-33.8-6.8H394L280 112h48c13.3 0 24-10.7 24-24s-10.7-24-24-24H184c-13.3 0-24 10.7-24 24s10.7 24 24 24h8v152h-54.4l-52.8-66c-3-3.8-7.6-6-12.5-6H48c-8.8 0-16 7.2-16 16v88h40c13.3 0 24 10.7 24 24s-10.7 24-24 24H32v88c0 8.8 7.2 16 16 16h24.3c4.9 0 9.5-2.2 12.5-6l52.8-66H192v152h-8c-13.3 0-24 10.7-24 24s10.7 24 24 24h144c13.3 0 24-10.7 24-24s-10.7-24-24-24h-48l114-152h100.4c11.6 0 23.1-2.3 33.8-6.8l65-27.1c8.9-3.7 14.8-12.5 14.8-22.2s-5.8-18.4-14.8-22.2l-65-27.1z"/>`,
    rosguard: `<path fill="currentColor" d="M11 8v6.5c0 .28-.23.5-.5.5L5 14.98zm-7 6.5v-6c0-.28.22-.5.5-.5h5zm5.46-8.08C8.98 7.1 8.26 7.5 7.5 7.5s-1.48-.4-1.96-1.08c-.47-.68-.65-1.57-.47-2.42h4.86c.18.85 0 1.74-.47 2.42m.37-2.92H5.17c-.36.01-.66-.38-.67-.87v-.09c.01-.45.26-.82.59-.86l4.67-.67c.18-.03.37.04.51.21c.14.16.23.4.23.65v.76c-.01.49-.31.88-.67.87"/>`,
    reserve: `<path fill="currentColor" fill-rule="evenodd" d="M4.818 4.318Q3.5 5.636 3.5 7.5t1.318 3.182T8 12t3.182-1.318T12.5 7.5t-1.318-3.182T8 3T4.818 4.318M17 6q-3.5 0-3.5 3.5T17 13t3.5-3.5T17 6M1.75 20.5q0-6.75 6.25-6.75t6.25 6.75q0 .074-.014.146q-.015.073-.043.141t-.069.13q-.041.061-.094.113q-.052.053-.113.094t-.13.069t-.141.043t-.146.014t-.146-.014q-.073-.015-.141-.043t-.13-.069t-.113-.094q-.053-.052-.094-.113t-.069-.13t-.043-.141t-.014-.146q0-5.25-4.75-5.25T3.25 20.5q0 .074-.014.146q-.015.073-.043.141t-.069.13q-.041.061-.094.113q-.052.053-.113.094t-.13.069t-.141.043t-.146.014t-.146-.014q-.073-.015-.141-.043t-.13-.069t-.113-.094q-.053-.052-.094-.113t-.069-.13t-.043-.141t-.014-.146m13.114-5.393q2.37-1.422 4.784-.215q2.602 1.301 2.602 4.608q0 .074-.014.146q-.015.073-.043.141t-.069.13q-.041.061-.094.113q-.052.053-.113.094t-.13.069t-.141.043t-.146.014q-.074 0-.146-.014q-.073-.015-.141-.043t-.13-.069q-.061-.041-.113-.094q-.053-.052-.094-.113t-.069-.13t-.043-.141t-.014-.146q0-2.38-1.773-3.267q-1.677-.838-3.341.16q-.063.038-.133.063t-.143.036t-.146.007q-.074-.003-.146-.021t-.138-.05q-.067-.031-.127-.075q-.059-.044-.108-.099q-.05-.055-.088-.118t-.063-.133t-.036-.143t-.007-.146t.021-.146t.05-.138q.031-.067.075-.127q.044-.059.099-.108q.055-.05.118-.088"/>`,
    volunteer: `<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>`,
    combined_arms: `<path fill="green" stroke="currentColor" stroke-linecap="square" stroke-miterlimit="3.5" stroke-width="1.5" d="M3 15.5C3 8.5 7 4 12 4c4.5 0 7.5 3.5 7.5 7.5l2 2v2Zm4.5 0q1.5 5 7 5"/>`,
    motorized_rifle: `<path fill="green" fill-rule="evenodd" d="M8 36.1a.1.1 0 0 1 .1-.1h63.8a.1.1 0 0 1 .1.1V50c0 .96-.338 1.84-.9 2.529a12.11 12.11 0 0 0-6.846-10.439A12.11 12.11 0 0 0 46.933 54H33.067A12.109 12.109 0 1 0 8.9 52.529c-.562-.69-.9-1.57-.9-2.529zM62.985 54h-7.97a4.108 4.108 0 1 1 7.97 0m-37.98-1.914a4.1 4.1 0 0 1-.02 1.914h-7.97a4.108 4.108 0 1 1 7.99-1.914" clip-rule="evenodd"/><path fill="green" d="m71.1 52.529l-2.498.097a2.5 2.5 0 0 0 4.434 1.484zm-.295-2.223l2.437-.557zm-23.61 0l-2.437-.557zM46.933 54v2.5a2.5 2.5 0 0 0 2.491-2.707zm-13.866 0l-2.491-.207a2.5 2.5 0 0 0 2.491 2.707zm-.262-3.694l2.438-.557zm-6.551-8.216l1.084-2.252zm-17.06 8.216l-2.436-.557zM8.9 52.529l-1.936 1.58a2.5 2.5 0 0 0 4.435-1.483zM55.015 54l-2.425.608a2.5 2.5 0 0 0 2.425 1.892zm7.97 0v2.5a2.5 2.5 0 0 0 2.425-1.892zm-7.99-1.914l-2.438-.557zm8.01 0l2.438-.557zM24.986 54v2.5a2.5 2.5 0 0 0 2.425-1.892zm.02-1.914l2.438-.557zM17.016 54l-2.425.608a2.5 2.5 0 0 0 2.425 1.892zm-.02-1.914l-2.438-.557zm5.788-2.788l-1.085 2.253zM8.1 33.5a2.6 2.6 0 0 0-2.6 2.6h5a2.4 2.4 0 0 1-2.4 2.4zm63.8 0H8.1v5h63.8zm2.6 2.6a2.6 2.6 0 0 0-2.6-2.6v5a2.4 2.4 0 0 1-2.4-2.4zm0 13.9V36.1h-5V50zm-1.464 4.11A6.5 6.5 0 0 0 74.5 50h-5c0 .362-.125.688-.337.947zm-4.668-3.248q.199.879.234 1.764l4.996-.195a14.6 14.6 0 0 0-.356-2.682zm-5.199-6.52a9.6 9.6 0 0 1 5.199 6.52l4.874-1.113a14.6 14.6 0 0 0-7.904-9.911zm-8.338 0a9.61 9.61 0 0 1 8.338 0l2.17-4.504a14.6 14.6 0 0 0-12.678 0zm-5.199 6.52a9.6 9.6 0 0 1 5.199-6.52l-2.17-4.504a14.6 14.6 0 0 0-7.904 9.911zm-.208 2.931a9.6 9.6 0 0 1 .208-2.931l-4.874-1.113a14.6 14.6 0 0 0-.317 4.458zM33.067 56.5h13.866v-5H33.067zm-2.7-5.638c.223.972.29 1.96.209 2.931l4.983.414a14.7 14.7 0 0 0-.316-4.458zm-5.198-6.52a9.6 9.6 0 0 1 5.199 6.52l4.874-1.113a14.6 14.6 0 0 0-7.903-9.911zm-8.338 0a9.61 9.61 0 0 1 8.338 0l2.17-4.504a14.6 14.6 0 0 0-12.677 0zm-5.199 6.52a9.6 9.6 0 0 1 5.199-6.52l-2.17-4.504a14.6 14.6 0 0 0-7.903 9.911zm-.233 1.764c.022-.589.1-1.18.233-1.764l-4.874-1.113c-.203.889-.32 1.786-.356 2.682zM5.5 50c0 1.556.55 2.99 1.464 4.11l3.873-3.163A1.48 1.48 0 0 1 10.5 50zm0-13.9V50h5V36.1zm49.515 20.4h7.97v-5h-7.97zm-2.458-4.97a6.6 6.6 0 0 0 .033 3.078l4.85-1.216a1.6 1.6 0 0 1-.008-.75zm3.576-4.484a6.6 6.6 0 0 0-3.576 4.483l4.875 1.113c.109-.477.429-.879.87-1.091zm5.734 0a6.6 6.6 0 0 0-5.734 0l2.169 4.505a1.6 1.6 0 0 1 1.396 0zm3.576 4.483a6.6 6.6 0 0 0-3.576-4.483l-2.169 4.505c.441.212.761.614.87 1.091zm-.033 3.08c.25-.997.268-2.052.033-3.08l-4.875 1.113c.058.25.053.507-.008.75zm-38 0c.25-.997.268-2.052.033-3.08l-4.875 1.113c.057.25.053.507-.008.75zM17.015 56.5h7.97v-5h-7.97zm-2.458-4.97a6.6 6.6 0 0 0 .033 3.078l4.85-1.216a1.6 1.6 0 0 1-.008-.75zm3.576-4.484a6.6 6.6 0 0 0-3.576 4.483l4.875 1.113c.109-.477.429-.879.87-1.091zm5.734 0a6.6 6.6 0 0 0-5.734 0l2.169 4.505a1.6 1.6 0 0 1 1.396 0zm3.576 4.483a6.6 6.6 0 0 0-3.576-4.483l-2.169 4.505c.441.212.761.614.87 1.091z"/><path d="m71.912 35.921l1.673-1.858zM12 20.5h38.465v-5H12zm-1.5 15.4V22h-5v13.9zm-2.4-2.4a2.4 2.4 0 0 1 2.4 2.4h-5a2.6 2.6 0 0 0 2.6 2.6zm63.8 0H8.1v5h63.8zm1.685.563L54.813 17.169l-3.345 3.716L70.24 37.78zM50.465 20.5a1.5 1.5 0 0 1 1.003.385l3.345-3.716a6.5 6.5 0 0 0-4.348-1.669zm21.435 18a2.533 2.533 0 0 0 2.518-2.258a2.56 2.56 0 0 0-.833-2.18L70.24 37.78a2.44 2.44 0 0 1-.792-2.08a2.467 2.467 0 0 1 2.452-2.2zM12 15.5A6.5 6.5 0 0 0 5.5 22h5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M8.1 33.5a2.5 2.5 0 0 0 0 5zm63.732 5a2.5 2.5 0 0 0 0-5zm-34.5-2.5a2.5 2.5 0 0 0 5 0zm5-18a2.5 2.5 0 0 0-5 0zm-21 18a2.5 2.5 0 0 0 5 0zm5-18a2.5 2.5 0 0 0-5 0zM8.1 38.5h63.732v-5H8.1zM42.332 36V18h-5v18zm-16 0V18h-5v18zm-8.85 9.694a8.108 8.108 0 1 1 7.036 14.611a8.108 8.108 0 0 1-7.036-14.61m38-.001a8.108 8.108 0 1 1 7.036 14.611a8.108 8.108 0 0 1-7.036-14.61"/>`,
    infantry: `<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>`
};


/**
 * Icon type to viewBox mapping
 */
const iconViewBoxes = {
    'tank': "-40 0 550 400",
    'parachute': "-2 0 36 36",
    'motorized_rifle': "2 0 80 60",
    'combined_arms': "2 0 24 24",
    'rosguard': "0 0 20 20",
    'marines': "0 0 64 64",
    'special_forces': "0 0 64 64",
    'air': "0 0 576 586",
    'artillery': "0 0 552 552",
    'engineer': "0 0 28 28",
    'default': "0 0 24 24"
};

/**
 * Icon type to default size mapping
 */
const iconSizes = {
    'tank': { width: 60, height: 60 },
    'parachute': { width: 30, height: 30 },
    'motorized_rifle': { width: 50, height: 50 },
    'combined_arms': { width: 24, height: 24 },
    'rosguard': { width: 30, height: 30 },
    'marines': { width: 64, height: 64 },
    'special_forces': { width: 64, height: 64 },
    'air': { width: 60, height: 66 },
    'artillery': { width: 60, height: 60 },
    'engineer': { width: 18, height: 18 },
    'default': { width: 40, height: 40 }
};

/**
 * Creates an SVG for an orc with a specified size, using the orcSketch template from ./js/orc-sketch.js.
 * @param {number} size - The size of the SVG.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {string} The SVG string.
 */
function createOrcSvg(size = 60, rotation = 0, flipX = false, flipY = false) {
  const scaleX = flipX ? -1 : 1;
  const scaleY = flipY ? -1 : 1;

  return `
    <svg width="${size}" height="${size}" viewBox="-5 0 120 120" 
    xmlns="http://www.w3.org/2000/svg" 
    style="transform: rotate(${rotation}deg) scale(${scaleX}, ${scaleY}); transform-origin: center;">
      ${window.orcSketch}
    </svg>
  `;
}

/**
 * Creates an SVG for an orc with a specified size, using the orcSketch template from ./js/orc-sketch.js.
 * @param {number} size - The size of the SVG.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {string} The SVG string.
 */
function createOrcMarinesSvg(size = 60, rotation = 0, flipX = false, flipY = false) {
  const scaleX = flipX ? -1 : 1;
  const scaleY = flipY ? -1 : 1;

  return `
    <svg width="${size}" height="${size}" viewBox="-5 0 120 120" 
    xmlns="http://www.w3.org/2000/svg" 
    style="transform: rotate(${rotation}deg) scale(${scaleX}, ${scaleY}); transform-origin: center;">
      ${window.orcMarinesSketch}
    </svg>
  `;
}

/**
 * Creates an SVG for a tank with a specified size, using the tankSketch template from ./js/tank-sketch.js.
 * @param {number} size - The size of the SVG.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {string} The SVG string.
 */
function createTankSvg(size = 60, rotation = 0, flipX = false, flipY = false) {
  const scaleX = flipX ? -1 : 1;
  const scaleY = flipY ? -1 : 1;

  return `
    <svg width="${size}" height="${size}" viewBox="-40 0 550 400" 
    xmlns="http://www.w3.org/2000/svg" 
    style="transform: rotate(${rotation}deg) scale(${scaleX}, ${scaleY}); transform-origin: center;">
      ${window.tankSketch}
    </svg>
  `;
}

/**
 * Create SVG for a generic icon type with optional rotation and flipping.
 * @param {string} iconType - The type of icon to create.
 * @param {number} size - The size of the SVG.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {string} The SVG string.
 */
function createIconSvg(iconType, size = 40, rotation = 0, flipX = false, flipY = false) {
    // Tank uses a special SVG creation function
    if (iconType === 'tank') {
        return createTankSvg(size, rotation, flipX, flipY);
    } else if (iconType === 'infantry') {
        return createOrcSvg(size, rotation, flipX, flipY);
    // } else if (iconType === 'marines') {
    //     return createOrcMarinesSvg(size, rotation, flipX, flipY);
    } else {
      const path = svgPaths[iconType];
      if (!path) {
          console.warn(`No SVG path for icon type: ${iconType}, using default`);
          return createOrcSvg(size, rotation, flipX, flipY);
      }
      
      const scaleX = flipX ? -1 : 1;
      const scaleY = flipY ? -1 : 1;
      const viewBox = iconViewBoxes[iconType] || iconViewBoxes.default;
      const actualSize = size;
      
      return `
          <svg width="${actualSize}" height="${actualSize}" viewBox="${viewBox}"
          xmlns="http://www.w3.org/2000/svg" fill="currentColor"
          style="transform: rotate(${rotation}deg) scale(${scaleX}, ${scaleY}); transform-origin: center;">
              ${path}
          </svg>
      `;
    }
}

/**
 * Add a generic icon marker to the map at the specified coordinates.
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {string} iconType - The type of icon to display.
 * @param {number} size - The size of the icon.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addGenericIconToMap(lat, lng, iconType, size = 40, rotation = 0, flipX = false, flipY = false) {
    const iconSvg = createIconSvg(iconType, size, rotation, flipX, flipY);
    const dimensions = iconSizes[iconType] || iconSizes.default;
    const actualSize = (iconType === 'tank') ? dimensions.width : size;
    
    const icon = L.divIcon({
        html: iconSvg,
        className: `enemy-icon ${iconType}-marker`,
        iconSize: [actualSize, actualSize],
        iconAnchor: [actualSize / 2, actualSize / 2]
    });
    return L.marker([lat, lng], { icon: icon }).addTo(window.map);
}

/**
 * Add parachute icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addParachuteToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'parachute', 40, rotation, flipX, flipY);
}

/**
 * Add special forces icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addSpecialForcesToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'special_forces', 40, rotation, flipX, flipY);
}

/**
 * Add artillery icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addArtilleryToMap(lat, lng, rotation = 0, flipX = true, flipY = false) {
    return addGenericIconToMap(lat, lng, 'artillery', 40, rotation, flipX, flipY);
}

/**
 * Add marines icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addMarinesToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'marines', 40, rotation, flipX, flipY);
}

/**
 * Add engineer icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addEngineerToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'engineer', 40, rotation, flipX, flipY);
}

/**
 * Add reconnaissance icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addReconToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'binoculars', 40, rotation, flipX, flipY);
}

/**
 * Add air icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addAirToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'air', 40, rotation, flipX, flipY);
}

/**
 * Add Rosguard icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addRosguardToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'rosguard', 40, rotation, flipX, flipY);
}

/**
 * Add BARS icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addBARSToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'reserve', 40, rotation, flipX, flipY);
}

/**
 * Add volunteer icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addVolunteerToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'volunteer', 40, rotation, flipX, flipY);
}

/**
 * Add combined arms icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addCombinedArmsToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
    return addGenericIconToMap(lat, lng, 'combined_arms', 40, rotation, flipX, flipY);
}

/**
 * Add motorized rifle icon to map
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addMotorizedRifleToMap(lat, lng, rotation = 0, flipX = true, flipY = false) {
    return addGenericIconToMap(lat, lng, 'motorized_rifle', 40, rotation, flipX, flipY);
}

/**
 * Adds an orc marker to the map at the specified coordinates.
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addOrcToMap(lat, lng, rotation = 0, flipX = false, flipY = false) {
  const orcIcon = L.divIcon({
    html: createOrcSvg(35, rotation, flipX, flipY),
    className: 'orc-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

  return L.marker([lat, lng], { icon: orcIcon }).addTo(window.map);
}

/**
 * Adds a tank marker to the map at the specified coordinates.
 * @param {number} lat - The latitude of the marker.
 * @param {number} lng - The longitude of the marker.
 * @param {number} rotation - The rotation angle in degrees.
 * @param {boolean} flipX - Whether to flip the SVG horizontally.
 * @param {boolean} flipY - Whether to flip the SVG vertically.
 * @returns {L.Marker} The added marker.
 */
function addTankToMap(lat, lng, rotation = 0, flipX = true, flipY = false) {
  const tankIcon = L.divIcon({
    html: createTankSvg(60, rotation, flipX, flipY),
    className: 'tank-marker',
    iconSize: [60, 60],
    iconAnchor: [30, 30]
  });
  return L.marker([lat, lng], { icon: tankIcon }).addTo(window.map);
}

/**
 * Fetches enemy positions data from JSON file
 * @returns {Promise<Object>} Promise resolving to the enemy positions data
 */
async function fetchEnemyPositions() {
    try {
        const response = await fetch('./data/enemy_positions/enemy_positions_icons_latest.json');
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Failed to fetch enemy positions:', error);
        return {};
    }
}

/**
 * Places all enemy icons on the map
 * Each entry format: [icon_type, [longitude, latitude]]
 * @param {Object} enemyData - Dictionary of {unit_name: [icon_type, [lng, lat]]}
 */
function placeAllEnemyIcons(enemyData) {
    for (const [unitName, data] of Object.entries(enemyData)) {
        const [iconType, coordinates] = data;
        const [lng, lat] = coordinates;
        
        // Use the mapped function if available, otherwise use generic
        const addFunction = iconTypeToFunction[iconType] || addGenericIconToMap;
        addFunction(lat, lng);
    }
}

/**
 * Loads enemy positions and places icons on the map
 * Call this after the map is initialized
 * @returns {Promise<Object>} Promise resolving to the enemy positions data
 */
async function loadAndDisplayEnemyIcons() {
    const enemyData = await fetchEnemyPositions();
    window.enemyPositionsIcons = enemyData;
    placeAllEnemyIcons(enemyData);
    return enemyData;
}

// Export for use in other modules
window.fetchEnemyPositions = fetchEnemyPositions;
window.placeAllEnemyIcons = placeAllEnemyIcons;
window.loadAndDisplayEnemyIcons = loadAndDisplayEnemyIcons;
