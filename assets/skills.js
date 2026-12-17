const toolGroups = [
  [
    "AI & creative tools",
    [
      ["Higgsfield", "higgsfield.png"],
      ["Dreamina", "dreamina.png"],
      ["Muse (Meta)", "muse.png"],
      ["Codex", "codex.png"],
      ["TripoAI", "tripo.png"],
      ["Adobe Photoshop", "photoshop.svg"],
    ],
  ],
  [
    "3D & animation",
    [
      ["Blender", "blender.svg"],
      ["CLO3D", "clo.png"],
      ["MetaHuman", "metahuman.png"],
      ["Maya", "maya.svg"],
      ["ZBrush", "zbrush.png"],
      ["Unreal Engine 5 (UE5)", "unrealengine.svg"],
    ],
  ],
  [
    "Data & business",
    [
      ["Python", "python.svg"],
      ["MySQL", "mysql.svg"],
      ["Tableau", "tableau.png"],
      ["Power BI", "powerbi.png"],
      ["SAP", "sap.svg"],
      ["SPSS", "spss.svg"],
    ],
  ],
  [
    "Microsoft Office Suite",
    [
      ["Excel", "excel.svg"],
      ["PowerPoint", "powerpoint.svg"],
      ["Word", "word.svg"],
    ],
  ],
];

export function technicalSkills() {
  const groups = toolGroups
    .map(([title, tools]) => {
      const list = tools
        .map(([name, file]) => {
          const icon = new URL("../icons/" + file, import.meta.url);
          return (
            '<li><img width="26" height="26" src="' +
            icon.href +
            '" alt="">' +
            name +
            "</li>"
          );
        })
        .join("");
      return "<section><h4>" + title + "</h4><ul>" + list + "</ul></section>";
    })
    .join("");
  return (
    '<article class="card toolkit"><h3>Technical skills</h3>' +
    groups +
    "</article>"
  );
}
