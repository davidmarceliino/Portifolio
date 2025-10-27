const projects = [
    {
        id:"p01",
        title:"Rotina",
        image:"",
        url:"../projects/TCC/index.html",
        description:"Proejto 01"
    },

]

function openProject(url){
    const iframe = document.getElementById("project-frame");

    if(!frame) return;
    iframe.src = url || "";

    iframe.scrollIntoView({behavior:"smooth", block:"start"})

}

function createProjectCard(p){
    const card = document.createElement("article");

    card.className = "image-card";
    card.setAttribute("data-project-id", p.id);

    card.innerHTML = `
    <h2> ${p.tilte}</h2>
    <img src=${p.image} alt="imagem do projeto">
    <h3> ${p.description} </h3>
    `;

    card.addEventListener("click", () =>{
        openProject(p.url);
    })
    return card;
}

function renderProjects(list){
    const grid = document.getElementById

    if(!grid) return;

    grid.innerHTML = "";

    for(let i = 0; i < list.length; i++){
        grid.appendChild(createProjectCard(list[i]));
    }
}

document.addEventListener("DOMContentLoaded", () =>{
    renderProjects(projects);
});

document.getElementById("close-btn").addEventListener("click", () =>{
    window.location.href = "#projects";
})