
const searchbar = document.querySelector("#cidade")
const cidadeAtual = document.querySelector("#cidade-atual")
const paisAtual = document.querySelector("#pais-atual")
const horaLocal = document.querySelector("#hora-local")
const temperaturaLocal = document.querySelector(".temperature")
const unitControl = document.querySelector(".unit-control")
const cartoesPrevisao = document.querySelectorAll(".hourly-list .forecast-card")
const indicadores = document.querySelectorAll(".metric-value")
let intervaloHoraLocal;
let requisicaoRegiao = 0;


lastSearch()
unitControl.addEventListener("click", alternarUnidade)



searchbar.addEventListener("keydown",(event) =>{
    if (event.key !== "Enter") return;
    const termo = searchbar.value.trim()
   
    if(termo === "")return;
    const requisicaoAtual = ++requisicaoRegiao;

    
    buscarLocalidades(termo)
    .then(async resultado =>{
        if (requisicaoAtual !== requisicaoRegiao) return;

        if(resultado.length === 0) return;
        
        

       const localidade = resultado.find(
         item => item.name.toLowerCase() === termo.toLowerCase()
        );

        if (!localidade) return;

        await carregarDadosRegiao(localidade, requisicaoAtual)
        

        
        
    })
    .catch((error) => {
        console.error(error)
    })
    

    
})

async function carregarDadosRegiao(localidade, requisicaoAtual) {
    // A mesma resposta alimenta os dados preparados e os indicadores.
    const previsao = await buscarPrevisao(localidade);
    if (requisicaoAtual !== requisicaoRegiao) return;

    atualizarHoraLocal(previsao.timezone);
    const dadosMeteorologicos = prepararDadosMeteorologicos(previsao);

    cidadeAtual.textContent = localidade.name
        .split(" ")
        .map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase())
        .join(" ");

    paisAtual.textContent = localidade.country
        .split(" ")
        .map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1).toLowerCase())
        .join(" ");

    cardPrincipal(dadosMeteorologicos, localidade.country, localidade.name)
    dadosIndicadores(previsao)
    previsoesFuturas(dadosMeteorologicos, previsao)
}

async function restaurarUltimaRegiao(ultimaRegiao) {
    if (!ultimaRegiao.lastCity) return;
    const requisicaoAtual = requisicaoRegiao;

    try {
        const localidades = await buscarLocalidades(ultimaRegiao.lastCity)
        if (requisicaoAtual !== requisicaoRegiao) return;

        const localidade = localidades.find(item =>
            item.name.toLowerCase() === ultimaRegiao.lastCity.toLowerCase() &&
            (!ultimaRegiao.lastCountry || item.country.toLowerCase() === ultimaRegiao.lastCountry.toLowerCase())
        )

        if (localidade) await carregarDadosRegiao(localidade, requisicaoAtual)
    } catch (error) {
        console.error(error)
    }
}





function atualizarHoraLocal(fusoHorario) {
    clearInterval(intervaloHoraLocal);

    if (typeof fusoHorario !== "string" || fusoHorario === "") return;

    salvarStorage("lastTimezone", fusoHorario);

    const formatador = new Intl.DateTimeFormat("pt-PT", {
        timeZone: fusoHorario,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    });

    function atualizar() {
        horaLocal.textContent = formatador.format(new Date());
    }

    atualizar();

    intervaloHoraLocal = setInterval(atualizar, 1000);
}

function salvarStorage(chave, valor) {
    if (typeof chave !== "string") return;
    localStorage.setItem(chave, JSON.stringify(valor));
}

function lastDataStorage() {   
    const getStorage = (key) => {
        try {
            return JSON.parse(localStorage.getItem(key))
        } catch {
            return null
        }
    }

    // Usa Celsius como padrão quando a chave não existe ou tem um valor inválido.
    const unidadeGuardada = getStorage("unidade")
    const unidade = unidadeGuardada === "f" ? "f" : "c"

    if (unidadeGuardada !== "c" && unidadeGuardada !== "f") {
        salvarStorage("unidade", unidade)
    }

    return {
        lastCelsius: getStorage("lastCelsius"),
        lastFahrenheit: getStorage("lastFahrenheit"),
        lastCountry: getStorage("lastCountry"),
        lastCity: getStorage("lastCity"),
        lastTimezone: getStorage("lastTimezone"),
        unidade
    }
}

function lastSearch() {
    const lastData = lastDataStorage()

    if (lastData.lastTimezone) atualizarHoraLocal(lastData.lastTimezone)
    restaurarUltimaRegiao(lastData)

    temperaturaLocal.dataset.unit = lastData.unidade
    if (lastData.lastCelsius !== null && lastData.lastFahrenheit !== null) {
        atualizarTemperaturaPrincipal(lastData.lastCelsius, lastData.lastFahrenheit, lastData.unidade)
    }
}
function alternarUnidade() {
    // Este é o único ponto que altera e persiste a unidade selecionada.
    const unidade = lastDataStorage().unidade === "c" ? "f" : "c"
    salvarStorage("unidade", unidade)

    const dados = lastDataStorage()
    if (dados.lastCelsius !== null && dados.lastFahrenheit !== null) {
        atualizarTemperaturaPrincipal(dados.lastCelsius, dados.lastFahrenheit, unidade)
    }
    temperaturaLocal.dataset.unit = unidade
}

function atualizarTemperaturaPrincipal(celsius, fahrenheit, unidade) {
    const temperatura = unidade === "c" ? celsius : Number(fahrenheit.toFixed(2))
    const simbolo = unidade === "c" ? "°C" : "°F"
    temperaturaLocal.innerHTML = `${temperatura}<span>${simbolo}</span>`
}

function dadosIndicadores(previsao) {
    const {relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m} = previsao.current
    const {precipitation_probability,uv_index,visibility} = previsao.hourly

    const horaAtual = previsao.current.time.slice(0, 13);

    const indiceAtual = previsao.hourly.time.findIndex(
        hora => hora.slice(0, 13) === horaAtual
    );

    indicadores[0].innerHTML = relative_humidity_2m + "%"
    indicadores[1].innerHTML = pressure_msl + "hPa"
    indicadores[2].innerHTML = wind_speed_10m + "km/h"
    indicadores[3].innerHTML =  precipitation_probability[indiceAtual] + "%"
    indicadores[4].innerHTML = uv_index[indiceAtual]
    indicadores[5].innerHTML = visibility[indiceAtual] + "m"
   


}
// Preenchimento do card Principal
function cardPrincipal(dadosMeteorologicos, paisAtual, cidadeAtual) {
    const unidade = lastDataStorage().unidade

    const celsius = dadosMeteorologicos[0].temperatura
    const fahrenheit = (celsius * 9 / 5) + 32

    atualizarTemperaturaPrincipal(celsius, fahrenheit, unidade)

    salvarStorage("lastCountry", paisAtual)
    salvarStorage("lastCity", cidadeAtual)
    salvarStorage("lastCelsius", celsius)
    salvarStorage("lastFahrenheit", fahrenheit)
}
// Função que ira procurar os dados meteorolÃ³gicos usando o paramentro do objeto com as informações da região
function prepararDadosMeteorologicos(previsao) {
    // Recebe a previsão já consultada para evitar um segundo pedido à API.
    const temperaturas = previsao.hourly.temperature_2m
    const horas = []
    
    const dadosMeteorologicos = [];

    previsao.hourly.time.forEach(element => {
        horas.push(element)
    });
    
    horas.forEach((elemento, indice) => {
        dadosMeteorologicos.push([elemento, temperaturas[indice]]);
    });

    
    const dadosCorrentes ={
        hora:previsao.current.time.split("T")[1],
        temperatura:previsao.current.temperature_2m

    } 
    
    dadosMeteorologicos.unshift(dadosCorrentes)

    return dadosMeteorologicos
}

async function previsoesFuturas(dadosMeteorologicos,previsao){
            const previsoesFuturas = await dadosMeteorologicos
            .slice(1)
            .filter(([hora]) => hora > previsao.current.time)
            cartoesPrevisao.forEach((element , indice) =>{
          
                const previsaoFutura = previsoesFuturas[indice]

                if (!previsaoFutura) return

                element.querySelector(".forecast-time").textContent = previsaoFutura[0].split("T")[1]
                element.querySelector("strong").textContent = previsaoFutura[1]
        })

}
// Buscar as regiÃµes pesquisadas pelo o usuÃ¡rio
async function buscarLocalidades (termo){
    
    try{
        const localidades = []

        const resposta = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(termo)}&count=10&language=pt&format=json`)

       

        if(!resposta.ok){
            throw new Error(`Erro HTTP: ${resposta.status}`)
        }

        const resultado = await resposta.json()

        if (Array.isArray(resultado.results)) {
            localidades.push(...resultado.results)
        }

        return localidades

    }
    catch (error) {
        console.error(error)
        throw error
    }
    
}

// Buscar as previsÃµes 
async function buscarPrevisao(localidade){      
    try{

        // const resposta = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${localidade.latitude}&longitude=${localidade.longitude}&current=temperature_2m&hourly=temperature_2m&timezone=auto`);

       const resposta = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${localidade.latitude}&longitude=${localidade.longitude}&current=temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,precipitation_probability,uv_index,visibility&timezone=auto&wind_speed_unit=kmh`);

        if(!resposta.ok){
            throw new Error(`Erro HTTP: ${resposta.status}`)
        }

        const resultado = await resposta.json()


        return resultado

    }
    catch (error) {
        console.error(error)
        throw error
    }
    

}

