let cookieCountCyle = 100;
let domainUniCycle=100;
let secureCountCycle=100;
let secureUniCycle=100;
let quoteh1Percent=.1;

let uniSum= null;
let grey50 = '#D9D9D9';
let colorChoices = ['deepskyblue','mediumseagreen', 'gold', '#9953ee', '#fe15a5', 'orange', '#f60a06'];

//accent color should be determined by dividing stringUniCycle by 360 (color wheel) and then flooring the result. Resulting color should be used at full saturation and brightness.

let canvasWidth = 764;
let canvasHeight = 1080;
let rows = 14;
let cols = 8;
let margin=60;
let gap = 8;
let grid = [];
let cellW = null;
let cellH = null;

const TYPE_SPECS = {
h1:{font:['bold'], size:180, letterspacing: -9}, //bold weight, -3 letterspacing
h2: {font:['bold'],size:90, letterspacing: -4}, //bold weight, -3 letterspacing
h3: {font:['bold','regular'],size:60, letterspacing: -3}, //bold or reg weight, -3 letterspacing
h4: {font:['bold','regular'],size:30, letterspacing: -1}, //bold or reg weight, -1 letterspacing
h4a: {font:['regular'],size:30, letterspacing: -1}, //bold or reg weight, -1 letterspacing
h5:{font:'bold',size:18, letterspacing: 0}, //bold weight
h6: {font:'regular',size:12, letterspacing: 0},
h6a: {font:'extralight', size:12, letterspacing: 0},
h6b: {font:'bold', size:14, letterspacing:0},
h7: {font:'regular',size:8.5, letterspacing: 0}
}

function resolveTypeSpecs(h){
  const heading = TYPE_SPECS[h];
  const fonts = Array.isArray(heading.font) ? heading.font : [heading.font];
  return {
    font: fonts[Math.floor(rand()*fonts.length)],
    size: heading.size ,
    letterspacing: heading.letterspacing
  }
}

let loadedFonts = {};



const QUOTE_INFO = {
quoteSect1:{rows:[0,1,2,3],text:[["the price of"],["the",'price','of'],['the price', 'of']],sizes:['h2','h3']},
quoteSect2:{rows:[4,5,6,7],text:[["eternal vigilance is"],['eternal','vigilance','is'],['eternal','vigilance is'],['eter','nal','vigilance is'],['eter','nal','vigilance','is'],['eternal','vigi','lance','is']], sizes:['h1','h2','h3']},
quoteSect3:{rows:[8,9,10,11],text:[["indifference"],['indiff','erence'],['in','difference']],sizes:['h1','h2','h3']}
};
let quoteAttrib={rows:[12,13],text:["—Marshall McLuhan"],sizes:['h4a']}; //always h4 and in bottom 2 rows
let articleHeader="Article 12"; //always h5 and directly above articleCopy in bottom two rows
let articleSource = "Universal Declaration of Human Rights";
let articleCopy="No one shall be subjected to arbitrary or unlawful interference with his privacy, family, home or correspondence, nor to unlawful attacks on his honour and reputation.";//always h6 3 cols wide and in bottom two rows

let cta = "See your unique poster at nickmuffet.com/surveillance";




let cookieData = [];
let defaultCookieData = [];
let uniqueUrls = [];
let seed = 0;
let rngState = 0;

function rand() {
  rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// Density is matched to the displayed size so the canvas maps 1:1 to device
// pixels; non-integer downscaling by the browser makes small type look jagged.
let displayDensity = 1;
const ASSET_BASE = '/js/surveillance/';

function parseCookies(json) {
  // Pre-processed default data: {urls, seed}
  if (json && Array.isArray(json.urls) && typeof json.seed === 'number') {
    return {urls: json.urls, seed: json.seed};
  }
  const cookies = Array.isArray(json) ? json
    : Array.isArray(json && json.cookies) ? json.cookies
    : Object.values(json);
  const urls = new Set();
  for (const c of cookies) {
    if (c && typeof c.domain === 'string') {
      urls.add(c.domain.trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/^\.+/, '').replace(/^www\d*\./, ''));
    }
  }
  const text = JSON.stringify(cookies);
  let sum = 0;
  for (let i = 0; i < text.length; i++) sum += text.charCodeAt(i);
  return {urls: [...urls], seed: sum};
}

function printBackgroundUrls() {
  push();
  const style = resolveTypeSpecs('h6a');
  textFont(loadedFonts[style.font]);
  textSize(style.size);
  textAlign(LEFT, TOP);
  noStroke();
  fill('#efefef');
  const leading = style.size * 1.15;
  const lines = Math.ceil(canvasHeight / leading);
  let next = 0;
  for (let i = 0; i < lines; i++) {
    const firstW = textWidth(uniqueUrls[next % uniqueUrls.length] + '   ');

    let x = -rand() * firstW;
    while (x < canvasWidth) {
      const url = uniqueUrls[next % uniqueUrls.length] + '   ';
      text(url, x, i * leading);
      x += textWidth(url);
      next++;
    }
  }
  pop();
}

function preload() {
  cookieData = loadJSON(ASSET_BASE + 'default-cookies.json');
  defaultCookieData = cookieData;
  let fontFiles = [
    'OverusedGrotesk-Black.otf',
    'OverusedGrotesk-Bold.otf',
    'OverusedGrotesk-Book.otf',
    'OverusedGrotesk-ExtraBold.otf',
    'OverusedGrotesk-ExtraLight.otf',
    'OverusedGrotesk-Light.otf',
    'OverusedGrotesk-Medium.otf',
    'OverusedGrotesk-Regular.otf',
    'OverusedGrotesk-SemiBold.otf'
  ];
  for (let file of fontFiles) {
    let name = file.replace('OverusedGrotesk-', '').replace('.otf', '').toLowerCase();
    loadedFonts[name] = loadFont(`${ASSET_BASE}fonts/${file}`);
  }
}

function setup() {
  const cnv = createCanvas(canvasWidth, canvasHeight);
  const host = document.getElementById('surveillance-canvas');
  if (host) cnv.parent(host);
  applyDisplaySize();
  textFont('Overused Grotesk');

}

function draw() {
  background(260);
  main();
  noLoop()
}

// Saves a 4x resolution PNG. Everything is drawn in canvas coordinates, so
// raising pixelDensity scales it without touching the layout. The seeded
// rand() makes the redraw identical to what's on screen.
function savePoster() {
  pixelDensity(4);
  redraw();
  saveCanvas('poster', 'png');
  applyDisplaySize();
  redraw();
}

// Sizes the canvas to a whole number of device pixels (just under window
// height) and renders at 2x that, so the browser's downscale is an exact 2:1
// and small type stays crisp. Runs once; no resize handling is needed.
function applyDisplaySize() {
  const el = document.querySelector('canvas');
  const dpr = window.devicePixelRatio || 1;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  let devH = Math.floor((window.innerHeight - 10 * rem) * dpr);
  devH = Math.max(200, devH - (devH % 2));
  const devW = Math.round(devH * canvasWidth / canvasHeight);
  displayDensity = 2 * devH / canvasHeight;
  pixelDensity(displayDensity);
  el.style.setProperty('height', devH / dpr + 'px', 'important');
  el.style.setProperty('width', devW / dpr + 'px', 'important');
}

function keyPressed() {
  if (key === 's') savePoster();
}

// Hooks used by the upload UI on the page. Returns an error message or null.
function loadUserCookies(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch (e) {
    return 'That file is not valid JSON.';
  }
  const result = parseCookies(json);
  if (!result.urls.length) return 'No cookies with a domain were found in that file.';
  cookieData = json;
  redraw();
  return null;
}


function createGrid (r,c){
  let grid=[];

  let gridWidth = canvasWidth-margin;
  let gridHeight = canvasHeight-margin;
  cellW = (gridWidth-((cols-1)*gap))/cols;
  cellH = (gridHeight-((rows-1)*gap))/rows;

  for(let i = 0; i<r; ++i){
    let currentRow = [];
    for (let j = 0; j<c; ++j){
      currentRow[j]={
        filled: false,
        text: null,
        cellTL: [((margin/2)+(j*cellW)+(j*gap)),((margin/2)+(i*cellH)+(i*gap))],
        cellBL: [((margin/2)+(j*cellW)+(j*gap)),((margin/2)+(i*cellH)+(i*gap))+cellH],
        cellTR: [((margin/2)+(j*cellW)+(j*gap))+cellW,((margin/2)+(i*cellH)+(i*gap))],
        cellBR: [((margin/2)+(j*cellW)+(j*gap))+cellW,((margin/2)+(i*cellH)+(i*gap))+cellH]

      }
    }
    grid.push(currentRow);
  }
  console.log(grid);
  return grid;
}

function layoutTrackedText(str, row, col, size, config, sectionRows) {
  push();
  textSize(config.size);
  textFont(loadedFonts[config.font]);
  let currentX = grid[sectionRows[row]][col].cellBL[0];
  const glyphs = [];
  const chars = Array.from(str);

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const charWidth = textWidth(char);
    const nextX = currentX + charWidth + config.letterspacing;

    if (size !== 'h1' && currentX + charWidth > canvasWidth - margin / 2) {
      pop();
      return null;
    }

    glyphs.push({char, x: currentX, row});
    if (size === 'h1' && currentX + charWidth > canvasWidth) {
      row += 2;
      if (row >= sectionRows.length) {
        pop();
        return null;
      }
      glyphs.push({char, x: currentX - canvasWidth, row});
      currentX = nextX - canvasWidth;
    } else if (size === 'h1' && nextX >= canvasWidth && i < chars.length - 1) {
      row += 2;
      if (row >= sectionRows.length) {
        pop();
        return null;
      }
      currentX = nextX - canvasWidth;
    } else {
      currentX = nextX;
    }
  }
  pop();

  return {config, glyphs, lastRow: row};
}

function drawTrackedText(layout, sectionRows, topAligned = false) {
  push();
  textSize(layout.config.size);
  textFont(loadedFonts[layout.config.font]);
  if (topAligned) textAlign(LEFT, TOP);
  for (const glyph of layout.glyphs) {
    const cell = grid[sectionRows[glyph.row]][0];
    text(glyph.char, glyph.x, topAligned ? cell.cellTL[1] : cell.cellBL[1]);
  }
  pop();
}

function planQuote(tokens, quoteInfo, tokenIndex = 0, printRow = 0) {
  if (tokenIndex === tokens.length) return [];

  const candidates = [];
  for (const size of quoteInfo.sizes) {
    const spec = TYPE_SPECS[size];
    const fonts = Array.isArray(spec.font) ? spec.font : [spec.font];
    for (const font of fonts) {
      const config = {font, size: spec.size, letterspacing: spec.letterspacing};
      for (let col = 0; col < cols; col++) {
        candidates.push({size, config, col});
      }
    }
  }
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  for (const {size, config, col} of candidates) {
    const firstRow = printRow + (size === 'h1' ? 1 : 0);
    const remainingTokens = tokens.length - tokenIndex - 1;
    if (firstRow + remainingTokens >= quoteInfo.rows.length) continue;

    const layout = layoutTrackedText(
      tokens[tokenIndex], firstRow, col, size, config, quoteInfo.rows
    );
    if (!layout || layout.lastRow + remainingTokens >= quoteInfo.rows.length) continue;

    const rest = planQuote(tokens, quoteInfo, tokenIndex + 1, layout.lastRow + 1);
    if (rest) return [layout, ...rest];
  }
  return null;
}

function printQuote(quote){
  const quoteInfo = QUOTE_INFO[quote];
  const quoteVersion = quoteInfo.text[Math.floor(rand()*quoteInfo.text.length)];
  const layouts = planQuote(quoteVersion, quoteInfo);

  if (!layouts) {
    throw new Error(`Quote ${quote} cannot fit in its assigned rows`);
  }

  for (const layout of layouts) {
    drawTrackedText(layout, quoteInfo.rows);
  }
}

function printFooter(attribution, header, source, copy, cta) {
  const attributionCol = rand() < 0.5 ? 0 : cols / 2;
  const articleCol = attributionCol === 0 ? cols / 2 : 0;
  const row = attribution.rows[0];
  const attributionText = attribution.text[Math.floor(rand() * attribution.text.length)];
  const attributionLayout = layoutTrackedText(
    attributionText, 0, attributionCol, 'h4a', resolveTypeSpecs('h4a'), attribution.rows
  );
  if (!attributionLayout) throw new Error('Quote attribution cannot fit in the footer');
  push();
  translate(0, -cellH * 0.15);
  drawTrackedText(attributionLayout, attribution.rows, true);
  pop();

  push();
  const articleStyle = resolveTypeSpecs('h5');
  textFont(loadedFonts[articleStyle.font]);
  textSize(articleStyle.size);
  textAlign(LEFT, TOP);
  const [x, y] = grid[row][articleCol].cellTL;
  text(header, x, y-(cellH*.1));

  const sourceStyle = resolveTypeSpecs('h6b');
  textFont(loadedFonts[sourceStyle.font]);
  textSize(sourceStyle.size);
  const sourceY = y-(cellH*.1) + articleStyle.size * 1.25;
  text(source, x, sourceY);

  const copyStyle = resolveTypeSpecs('h6');
  textFont(loadedFonts[copyStyle.font]);
  textSize(copyStyle.size);
  textLeading(copyStyle.size * 1.25);
  text(copy, x, sourceY + sourceStyle.size * 1.25, 3 * cellW + 2 * gap);


  const ctaStyle = resolveTypeSpecs('h7');
  textAlign(LEFT, BOTTOM);
  textFont(loadedFonts[ctaStyle.font]);
  textSize(ctaStyle.size);
  text(cta,x, grid[row+1][articleCol].cellBL[1]);

  pop();
}

 // viewgrid test
 function viewGrid(){
  stroke('black');
  noFill();
  for(let i=0; i<rows; i++){
    for(let j=0; j<cols; j++){

      rect(
        grid[i][j].cellTL[0],
        grid[i][j].cellTL[1],
        cellW,
        cellH
      )
    }
  }
}


function printRects(color){
  let minW = 2;
  let maxW = cols;
  let minH = 2;
  let maxH = rows;
  if (!Number.isInteger(minW) || !Number.isInteger(maxW) ||
      !Number.isInteger(minH) || !Number.isInteger(maxH) ||
      minW < 1 || minW > maxW || maxW > cols ||
      minH < 1 || minH > maxH || maxH > rows) {
    throw new Error('Rectangle size limits must be whole cells within the grid');
  }
  push();
  noStroke();
  let colors = [color,color,grey50];
  let totalCells = rows * cols;
  let minCov = .5;
  let maxCov = .9;
  let surfaceCovTarget = setSurfaceCovTarget();
  function setSurfaceCovTarget(){
    let currentTarget = 0;
    while(currentTarget<minCov | currentTarget > maxCov){
      currentTarget = rand()
    }
    console.log(`surfaceCovTarget: ${currentTarget}`);
    return currentTarget;
  }
  let surfaceCov = calculateCovered(grid);
  console.log(`Total cells: ${totalCells}`);
  console.log(`surfaceCov`);
  console.log(surfaceCov);

  while (surfaceCov.percent<surfaceCovTarget){

    let startR= Math.floor(rand()*(rows-minH+1));
    let startC = Math.floor(rand()*(cols-minW+1));
    let w = minW + Math.floor(rand()*(Math.min(maxW, cols-startC)-minW+1));
    let h = minH + Math.floor(rand()*(Math.min(maxH, rows-startR)-minH+1));
    let fillC = colors[Math.floor(rand()*colors.length)];
    fill(fillC);

    let [x, y] = grid[startR][startC].cellTL;
    let [right, bottom] = grid[startR+h-1][startC+w-1].cellBR;
    rect(x-gap, y-gap, right-x+gap*2, bottom-y+gap*2);
    updateCells(startR, startC, w, h, grid);
    surfaceCov = calculateCovered(grid);
  } 
  pop();
}
function calculateCovered(targetGrid){
  let rows = targetGrid.length;
  let cols = targetGrid[0].length;
  let totalCells = rows*cols;
  let filledCells = 0;
  for(let i=0; i<rows;i++){
    for(let j=0; j<cols; j++){
      if(targetGrid[i][j].filled){
        filledCells+=1;
      }
    }
  }

  return{cells: filledCells, percent: (filledCells/totalCells)}
}

function updateCells(rowStart,colStart,w,h,targetGrid){
  let wMax = targetGrid[0].length;
  let hMax = targetGrid.length;
  let endW = (colStart+w)<wMax ? colStart+w : wMax;
  let endH = (rowStart+h)<hMax ? rowStart+h : hMax;

  for(let i = rowStart; i<endH; i++){
    for(let j= colStart; j<endW; j++){
      targetGrid[i][j].filled=true;
    }
  }

}


function main() {
  const parsed = parseCookies(cookieData);
  uniqueUrls = parsed.urls;
  seed = parsed.seed;
  rngState = seed;
  let accentColor = colorChoices[Math.floor(rand()*colorChoices.length)];
  console.log(`seed: ${seed}`);
  console.log(uniqueUrls);
  grid=createGrid(rows,cols);
  printBackgroundUrls();
  fill('black');
  printRects(accentColor);
  let quoteSects = ['quoteSect1','quoteSect2','quoteSect3'];
  for (let i=0; i<quoteSects.length; i++){
    printQuote(quoteSects[i]);
  }

  printFooter(quoteAttrib, articleHeader, articleSource,articleCopy, cta);

  // //view grid to test
  // viewGrid();

}
