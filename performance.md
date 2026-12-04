# Suorituskyky – Mäkelän Tilapuoti

## Etusivun mittaus

Suorituskykyä mitattiin Google Chromen Developer Tools -työkalun Network-välilehdellä. Mittauksissa käytettiin Disable cache -asetusta.

### Ennen E5-muutoksia (E4)

- Siirretty datamäärä (Transferred): 10,9 kB

### E5-muutosten jälkeen

- Siirretty datamäärä (Transferred): 12,2 kB
- Muutos: +1,3 kB 
- Vaatimus: alle 1 MB
- Tulos: Vaatimus täyttyy selvästi.

## Suorituskyvyn optimointi

- Sivustolla käytetään kevyttä HTML-, CSS- ja JavaScript-toteutusta.
- Tuotelistauksen kuvituksessa käytetään emoji-kuvakkeita erillisten kuvatiedostojen sijaan.
- Tuotteiden tiedot haetaan API-rajapinnasta.
- Tuotelistauksessa on staattinen varasisältö, joka näkyy myös ilman JavaScriptiä.
- Sivuston CSS-tyylit on toteutettu ilman raskaita ulkoisia tyylikirjastoja.
- Sivustolla huomioidaan käyttäjän vähennetyn liikkeen asetus (`prefers-reduced-motion`).
- Sivustolla ei käytetä erillisiä tuotekuvatiedostoja, joten niiden lataamista ei tarvita.

## Yhteenveto

Etusivun siirretty datamäärä oli E4-versiossa 10,9 kB ja E5-muutosten jälkeen 12,2 kB. Datamäärä kasvoi 1,3 kB, mutta pysyi selvästi alle 1 MB:n vaatimuksen.

E5-muutokset eivät siis pienentäneet etusivun siirrettyä datamäärää, mutta sivusto täyttää edelleen asetetun kokovaatimuksen.