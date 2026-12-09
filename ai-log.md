# AI-loki – Mäkelän Tilapuoti

## Projektin tiedot

- Asiakas: Mäkelän Tilapuoti
- Asiakasnumero: 1
- Projekti: Nelisivuinen verkkosivusto
- Käytetyt teknologiat: HTML, CSS ja JavaScript

## Tekoälyn käyttö

Tekoälyä käytettiin ohjelmointityön tukena, koodin suunnittelussa, virheiden selvittämisessä ja korjaamisessa.

Tekoälyn avulla:
- Tarkistettiin HTML-tiedostojen rakennetta ja saavutettavuutta.
- Kehitettiin CSS-tyylejä ja tummaa tilaa.
- Suunniteltiin tuotelistan hakutoimintoa.
- Kehitettiin yhteydenottolomakkeen validointia ja saavutettavuutta.
- Toteutettiin localStorage-tallennusta.
- Toteutettiin API-rajapinnan käyttöä.
- Selvitettiin Git-commitien ja tagien käyttöä.

## Toteutetut JavaScript-toiminnot

- Tuotteiden hakeminen hakusanan perusteella.
- Tuotteiden hakeminen API-rajapinnasta.
- Asiakastietojen hakeminen API-rajapinnasta.
- Tuotteiden näyttäminen dynaamisesti.
- Tuotekuvakkeiden näyttäminen yhtenäisellä tyylillä.
- Hakutulosten määrän näyttäminen.
- Hakusanan tallentaminen localStorageen.
- Yhteydenottolomakkeen kenttien tarkistus.
- Virheilmoitusten näyttäminen kenttien yhteydessä.
- Kohdistuksen siirtäminen ensimmäiseen virheelliseen kenttään.
- Lomakkeen luonnoksen tallentaminen localStorageen.
- Onnistumisviestin näyttäminen ilman sivun uudelleenlatausta.
- API-virheen käsittely uutisosiossa niin, ettei se estä muun etusivun toimintaa.
- Etusivun uutisten hakeminen API-rajapinnasta.
- Uutisen merkitseminen luetuksi painikkeella.

## API-rajapinta

Projektissa käytetään Vector Sigman API-rajapintaa.

- Asiakastiedot haetaan `/customer`-rajapinnasta.
- Tuotteet haetaan `/items`-rajapinnasta.
- Asiakasnumero on 1.
- Kielenä käytetään suomea (fi).
- Tuotteiden sivutusta tuetaan cursor-parametrilla.
- HTTP 429 -virhetilanteessa odotetaan Retry-After-otsakkeen mukaisesti ja yritetään uudelleen rajatusti.
- API-virheistä näytetään käyttäjälle ymmärrettävä ilmoitus.
- Etusivun uutiset haetaan /news-rajapinnasta.
- Uutisosion rajapintavirhe käsitellään erikseen, jotta muu sivusto toimii normaalisti.

## Popover

Tuotesivulla käytetään HTML:n natiivia popover-toimintoa.
Se avautuu ja sulkeutuu painikkeilla ja toimii myös näppäimistöllä.

## Tekijän tarkistus

Tekoälyn ehdottama koodi tarkistetaan, testataan ja tarvittaessa muokataan ennen palautusta.

Lomake ei vielä lähetä sähköpostia, vaan ilmoittaa käyttäjälle, että viesti on valmis.