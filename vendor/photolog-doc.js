/* Hive Photo Log - Word document builder (browser + Node).
 * buildDocument(docx, project, photos, opts) -> docx.Document
 *   photos: [{number, file_name, date, description, gps, bearing, image: Uint8Array|null, width, height}]
 *   opts:   {perPage: 2|4|6, showFile, showGps, showDir, logo: Uint8Array, logoW, logoH}
 * Layout mirrors the desktop app (photolog_core.py v1b).
 */
(function (root) {
  "use strict";
  var BLUE = "00ADEF", LIGHT = "E5F8FF", GREEN = "C2D64A", YELLOW = "FFDF00", GREY = "58595B", WHITE = "FFFFFF";
  var FONT = "Arial";
  var PAGE_W = 12240, PAGE_H = 15840, MARGIN = 1080, CONTENT_W = PAGE_W - 2 * MARGIN;
  var GUTTER = 80, GRID_TOP = 3300, GRID_BOTTOM = 1800, GRID_SLACK = 300;

  var LAYOUTS = {
    2: { cols: 1, rows: 2, img_w: 6.6, img_h: 2.85, title: 10, date: 9, desc: 9, det: 8, desc_h: 0,
         px: 1400, split: 0.5, date_label: "Date Taken: ", det_lines: 1, dmar: [70, 120] },
    4: { cols: 2, rows: 2, img_w: 3.15, img_h: 2.16, title: 9, date: 8, desc: 8.5, det: 7.5, desc_h: 0.95,
         px: 1000, split: 0.32, date_label: "Date: ", det_lines: 2, dmar: [60, 110] },
    6: { cols: 2, rows: 3, img_w: 3.15, img_h: 1.15, title: 9, date: 8, desc: 8, det: 7, desc_h: 0.75,
         px: 800, split: 0.32, date_label: "Date: ", det_lines: 2, dmar: [60, 110] }
  };

  function buildDocument(d, project, photos, opts) {
    opts = opts || {};
    var L = LAYOUTS[opts.perPage] || LAYOUTS[2];
    var showFile = opts.showFile !== false, showGps = opts.showGps !== false, showDir = opts.showDir !== false;
    var VA = d.VerticalAlignTable || d.VerticalAlign;
    var EXACT = (d.HeightRule && (d.HeightRule.EXACT || d.HeightRule.EXACTLY)) || "exact";
    var ATLEAST = (d.HeightRule && (d.HeightRule.ATLEAST || d.HeightRule.AT_LEAST)) || "atLeast";
    var AUTO = d.LineRuleType ? d.LineRuleType.AUTO : "auto";
    var FIXED = d.TableLayoutType ? d.TableLayoutType.FIXED : undefined;
    var p = project || {};

    var none = { style: d.BorderStyle.NONE, size: 0, color: WHITE };
    var noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
    var cellNone = { top: none, bottom: none, left: none, right: none };
    function line(c, s) { return { style: d.BorderStyle.SINGLE, size: s || 6, color: c }; }
    function box(c, s) { return { top: line(c, s), bottom: line(c, s), left: line(c, s), right: line(c, s) }; }
    function shade(fill) { return { fill: fill, type: d.ShadingType.CLEAR, color: "auto" }; }
    function t(text, size, o) {
      o = o || {};
      return new d.TextRun(Object.assign({ text: text || "", font: FONT, color: GREY, size: Math.round(size * 2) }, o));
    }
    function tight(o) {
      return Object.assign({ spacing: { before: 0, after: 0, line: 240, lineRule: AUTO } }, o || {});
    }
    function spacer(sz) {  // tiny paragraph (Word needs a paragraph after every table)
      sz = sz || 1;
      return new d.Paragraph({ spacing: { before: 0, after: 0, line: sz * 20, lineRule: d.LineRuleType ? d.LineRuleType.EXACT : "exact" },
                               children: [t("", sz)] });
    }
    function table(widths, rows, extra) {
      var total = widths.reduce(function (a, b) { return a + b; }, 0);
      return new d.Table(Object.assign({ width: { size: total, type: d.WidthType.DXA }, columnWidths: widths,
                                         layout: FIXED, borders: noBorders, rows: rows }, extra || {}));
    }
    function cell(w, children, o) {
      return new d.TableCell(Object.assign({ width: { size: w, type: d.WidthType.DXA }, borders: cellNone,
                                             children: children }, o || {}));
    }
    function inch(x) { return Math.round(x * 96); }       // ImageRun works in 96 dpi pixels
    function tw(x) { return Math.round(x * 1440); }        // inches -> twips

    // ------------------------------------------------------------- header
    var logoW = opts.logoW || 763, logoH = opts.logoH || 502;
    function logoRun(hIn) {
      return new d.ImageRun({ type: "png", data: opts.logo, transformation: { width: inch(hIn * logoW / logoH), height: inch(hIn) } });
    }
    var infoLab = 1500, infoVal = 2500;
    function infoRow(l1, v1, l2, v2) {
      var vals = [[l1, true], [v1, false], [l2, true], [v2, false]];
      var widths = [infoLab, infoVal, infoLab, CONTENT_W - 2 * infoLab - infoVal];
      return new d.TableRow({ children: vals.map(function (x, i) {
        return cell(widths[i], [new d.Paragraph(tight({ children: [t(x[0], 8, { bold: x[1] })] }))], {
          borders: { top: line(LIGHT, 4), bottom: line(LIGHT, 4), left: none, right: none },
          shading: x[1] ? shade(LIGHT) : undefined,
          margins: { top: 30, bottom: 30, left: 90, right: 90 } });
      }) });
    }
    var header = new d.Header({ children: [
      table([3000, CONTENT_W - 3000], [new d.TableRow({ children: [
        cell(3000, [new d.Paragraph(tight({ children: opts.logo ? [logoRun(60 / 96)] : [] }))],
             { verticalAlign: VA.BOTTOM, margins: { top: 0, bottom: 0, left: 0, right: 0 } }),
        cell(CONTENT_W - 3000, [new d.Paragraph(tight({ alignment: d.AlignmentType.RIGHT,
             children: [t("PHOTOGRAPHIC LOG", 15, { bold: true, color: BLUE, characterSpacing: 20 })] }))],
             { verticalAlign: VA.BOTTOM })
      ] })]),
      new d.Paragraph({ spacing: { before: 0, after: 100 },
                        border: { bottom: { style: d.BorderStyle.SINGLE, size: 18, color: GREEN, space: 4 } }, children: [] }),
      table([infoLab, infoVal, infoLab, CONTENT_W - 2 * infoLab - infoVal], [
        infoRow("Project", p.project_name, "Project No.", p.project_number),
        infoRow("Client", p.client, "Site Location", p.site_location)
      ]),
      new d.Paragraph({ spacing: { before: 0, after: 120 }, children: [] })
    ] });

    // ------------------------------------------------------------- footer
    var logoCol = 1350, pageCol = 3000;
    var pageRuns = [];
    if (p.document_ref) pageRuns.push(t(p.document_ref + "   |   ", 8, { bold: true, color: BLUE }));
    pageRuns.push(t("Page ", 8), new d.TextRun({ children: [d.PageNumber.CURRENT], font: FONT, size: 16, color: GREY }),
                  t(" of ", 8), new d.TextRun({ children: [d.PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: GREY }));
    var textRuns = [t("Hive Engineering Limited", 8, { bold: true, color: BLUE })];
    if (p.prepared_by) textRuns.push(t("   |   Prepared by: " + p.prepared_by, 8));
    var zero = { top: 0, bottom: 0, left: 0, right: 0 };
    var footer = new d.Footer({ children: [
      new d.Paragraph({ spacing: { before: 0, after: 60 },
                        border: { bottom: { style: d.BorderStyle.SINGLE, size: 12, color: YELLOW, space: 1 } }, children: [] }),
      table([logoCol, CONTENT_W - logoCol - pageCol, pageCol], [new d.TableRow({ children: [
        cell(logoCol, [new d.Paragraph(tight({ children: opts.logo ? [logoRun(0.42)] : [] }))], { verticalAlign: VA.CENTER, margins: zero }),
        cell(CONTENT_W - logoCol - pageCol, [new d.Paragraph(tight({ children: textRuns }))], { verticalAlign: VA.CENTER, margins: zero }),
        cell(pageCol, [new d.Paragraph(tight({ alignment: d.AlignmentType.RIGHT, children: pageRuns }))], { verticalAlign: VA.CENTER, margins: zero })
      ] })]),
      spacer(1)
    ] });

    // ------------------------------------------------------------- one photo
    function photoBlock(ph, width) {
      var left = Math.floor(width * L.split);
      var titleM = { top: 50, bottom: 50, left: 120, right: 120 };
      var imgPara;
      if (ph.image) {
        var scale = Math.min(L.img_w / ph.width, L.img_h / ph.height);
        imgPara = new d.Paragraph(tight({ alignment: d.AlignmentType.CENTER, keepNext: true, children: [
          new d.ImageRun({ type: "jpg", data: ph.image,
                           transformation: { width: inch(ph.width * scale), height: inch(ph.height * scale) } })] }));
      } else {
        imgPara = new d.Paragraph(tight({ alignment: d.AlignmentType.CENTER, children: [
          t("[Photo not found: " + (ph.file_name || "no file name") + "]", L.desc, { italics: true, color: "C00000" })] }));
      }
      var extras = [];
      if (showFile && ph.file_name) extras.push(["File Name: ", ph.file_name]);
      if (showGps && ph.gps) extras.push(["Lat/Long: ", ph.gps]);
      if (showDir && ph.bearing) extras.push(["Facing: ", ph.bearing]);
      var groups = L.det_lines === 1 ? [extras] : [
        extras.filter(function (x) { return x[0] === "File Name: "; }),
        extras.filter(function (x) { return x[0] !== "File Name: "; })];
      var descChildren = [new d.Paragraph(tight({ children: [t("Description: ", L.desc, { bold: true, color: BLUE }),
                                                               t(ph.description || "", L.desc)] }))];
      groups.filter(function (g) { return g.length; }).forEach(function (g, gi) {
        var runs = [];
        g.forEach(function (x, i) {
          runs.push(t((i ? "     " : "") + x[0], L.det, { bold: true, color: BLUE }), t(x[1], L.det));
        });
        descChildren.push(new d.Paragraph({ spacing: { before: gi === 0 ? 40 : 0, after: 0, line: 240, lineRule: AUTO }, children: runs }));
      });
      var descRow = { cantSplit: true, children: [
        new d.TableCell({ columnSpan: 2, width: { size: width, type: d.WidthType.DXA }, borders: box(BLUE),
                          margins: { top: L.dmar[0], bottom: L.dmar[0], left: L.dmar[1], right: L.dmar[1] },
                          children: descChildren })] };
      var grid = L.cols > 1, TITLE_H = 320;
      if (L.desc_h) descRow.height = { value: tw(L.desc_h), rule: grid ? EXACT : ATLEAST };
      return table([left, width - left], [
        new d.TableRow({ cantSplit: true, height: grid ? { value: TITLE_H, rule: EXACT } : undefined, children: [
          cell(left, [new d.Paragraph(tight({ keepNext: true, children: [t("Photo " + ph.number, L.title, { bold: true, color: WHITE })] }))],
               { borders: box(BLUE), shading: shade(BLUE), margins: titleM }),
          cell(width - left, [new d.Paragraph(tight({ keepNext: true, alignment: d.AlignmentType.RIGHT,
               children: [t(L.date_label + (ph.date || "—"), L.date, { color: WHITE })] }))],
               { borders: box(BLUE), shading: shade(BLUE), margins: titleM })
        ] }),
        new d.TableRow({ cantSplit: true, height: { value: tw(L.img_h) + 160, rule: grid ? EXACT : ATLEAST }, children: [
          new d.TableCell({ columnSpan: 2, width: { size: width, type: d.WidthType.DXA }, borders: box(BLUE),
                            shading: shade(LIGHT), verticalAlign: VA.CENTER,
                            margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [imgPara] })
        ] }),
        new d.TableRow(descRow)
      ]);
    }

    // ------------------------------------------------------------- body
    var body = [];
    var margin = { top: 2500, bottom: 1300, left: MARGIN, right: MARGIN, header: 500, footer: 500 };
    if (L.cols === 1) {
      photos.forEach(function (ph, i) {
        if (i) {
          if (i % 2 === 0) body.push(new d.Paragraph({ pageBreakBefore: true, keepNext: true, spacing: { before: 0, after: 0 }, children: [t("", 1)] }));
          else body.push(new d.Paragraph({ spacing: { before: 120, after: 120 }, children: [] }));
        }
        body.push(photoBlock(ph, CONTENT_W));
      });
    } else {
      // One continuous grid of fixed-height rows: exactly L.rows rows fit per page, with slack.
      margin.top = GRID_TOP; margin.bottom = GRID_BOTTOM;
      var rowH = Math.floor((PAGE_H - GRID_TOP - GRID_BOTTOM - GRID_SLACK) / L.rows);
      var colW = Math.floor(CONTENT_W / L.cols), innerW = colW - 2 * GUTTER;
      var rows = [];
      for (var r = 0; r * L.cols < photos.length; r++) {
        var cells = [];
        for (var c = 0; c < L.cols; c++) {
          var ph = photos[r * L.cols + c];
          cells.push(cell(colW, ph ? [photoBlock(ph, innerW), spacer(1)] : [spacer(1)],
                          { verticalAlign: VA.TOP, margins: { top: 0, bottom: 60, left: GUTTER, right: GUTTER } }));
        }
        rows.push(new d.TableRow({ cantSplit: true, height: { value: rowH, rule: EXACT }, children: cells }));
      }
      if (rows.length) body.push(table(Array(L.cols).fill(colW), rows));
    }
    body.push(spacer(1));

    return new d.Document({
      creator: p.prepared_by || "Hive Engineering",
      title: ("Photographic Log " + (p.project_number || "")).trim(),
      styles: { default: { document: { run: { font: FONT, size: 18, color: GREY }, paragraph: { spacing: { after: 0 } } } } },
      sections: [{ properties: { page: { size: { width: PAGE_W, height: PAGE_H }, margin: margin } },
                   headers: { default: header }, footers: { default: footer }, children: body }]
    });
  }

  // ------------------------------------------------------------- helpers shared with the page
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function fmtDate(y, m, dd) { return MONTHS[m - 1] + " " + dd + ", " + y; }
  function fmtGps(lat, lon) {
    if (typeof lat !== "number" || typeof lon !== "number" || isNaN(lat) || isNaN(lon)) return "";
    return Math.abs(lat).toFixed(6) + "° " + (lat >= 0 ? "N" : "S") + ", " + Math.abs(lon).toFixed(6) + "° " + (lon < 0 ? "W" : "E");
  }
  function fmtBearing(deg, ref) {
    if (typeof deg !== "number" || isNaN(deg)) return "";
    deg = ((deg % 360) + 360) % 360;
    var pt = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.floor((deg + 22.5) / 45) % 8];
    var mag = ref && String(ref).toUpperCase().charAt(0) === "M" ? " mag." : "";
    return (Math.round(deg) % 360) + "°" + mag + " (" + pt + ")";
  }

  var api = { buildDocument: buildDocument, LAYOUTS: LAYOUTS, fmtDate: fmtDate, fmtGps: fmtGps, fmtBearing: fmtBearing };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.HivePhotoLog = api;
})(typeof window !== "undefined" ? window : this);