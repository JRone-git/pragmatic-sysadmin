---
title: "Docker Compose -turvallisuuslista: 10 asiaa ennen käyttöönottoa"
date: 2026-11-28T10:00:00Z
draft: false
description: "Käytännön, kehittäjäkeskeinen tarkistuslista Docker Compose -tiedostojen suojaamiseksi ennen tuotantokäyttöä. Kiinnitä imaget, rajoita oikeuksia, hallitse salaisia avaimia ja eristä verkostot — ilman järjestelmänvalvojan termistöä."
tags: ["docker", "docker-compose", "turvallisuus", "kehitys", "säilöt"]
categories: ["säilöt"]
aliases:
  - /posts/docker-compose-security-checklist/
ShowToc: true
TocOpen: false
---

# Docker Compose -turvallisuuslista: 10 asiaa ennen käyttöönottoa

Et tarvitse järjestelmänvalvojan taitoja kirjoittaaksesi turvallisia Docker Compose -tiedostoja. Useimmat säiliöturvallisuusongelmat eivät ole monimutkaisia hyökkäyksiä — ne ovat oletusasetuksia, joita ei ole muutettu. `:latest`-tageja, root-käyttäjiä, salasanoja ympäristömuuttujissa, avoimia portteja. Kaikki korjattavissa kymmenessä minuutissa.

Tämä on tarkistuslista, jonka käyn läpi ennen kuin mikään Compose-tiedosto lähtee läppäriltäni. Se on tarkoitettu kehittäjille ja tukihenkilöstölle, jotka käyttävät säiliöitä — ei niille, jotka hallinnoivat Kubernetes-klustereita työkseen.

## 1. Kiinnitä joka kuvaversio — älä koskaan käytä `:latest`

Tämä on yleisin virhe, ja se puree sinuun kahdelta yöllä, kun ylävirran kuva muuttuu ja säiliösi hajoaa.

```yaml
# Älä tee näin
image: nginx:latest
image: postgres:latest
image: redis:latest

# Tee näin
image: nginx:1.27-alpine
image: postgres:16-alpine
image: redis:7.2-alpine
```

Alpine-variantit ovat pienempiä ja niissä on vähemmän vikakohtia. Kiinnitä testaamasi pääversio ja päätä päivityksistä itse — älä anna niiden tapahtua automaattisesti.
## 2. Aseta käynnistyspolitiikka joka palvelulle

Jos säiliö kaatuu etkä ole kertonut Dockerille mitä tehdä, se pysähtyy. Kaikille pitkään pyöriville palveluille (tietokannat, välimuistit, jonotusjärjestelmät) aseta politiikka:

```yaml
palvelut:
  db:
    kuva: postgres:16-alpine
    uudelleenkäynnistys: ellei-pysytetty
  välimuisti:
    kuva: redis:7.2-alpine
    uudelleenkäynnistys: virheen-sattuessa
```

- `ellei-pysytetty` — käynnistyy uudelleen ellet pysytä sitä tarkoituksella. Paras tietokannoille ja välimuisteille.
- `virheen-sattuessa` — käynnistyy uudelleen vain jos säiliö poistuu virhekoodilla. Hyvä työntekijäsäiliöille.
- `ei` — oletus. Älä käytä sitä palveluille, joiden pitäisi olla pystyssä.

Kertaluonteisille töille (siirrot, varmuuskopiot) `ei` on sopiva — haluat niiden ajavan kerran ja pysähtyvän.
## 3. Suorita säiliöt ei-root-käyttäjänä

Oletuksena säiliöt suoritetaan root-käyttäjänä. Jos hyökkääjä pääsee säiliöstä karkuun, hänellä on root-oikeudet sen sisällä. Useimmat viralliset kuvat tukevat ei-root-käyttäjää:

```yaml
palvelut:
  sovellus:
    kuva: node:20-alpine
    käyttäjä: "1000:1000"
```

Tarkista kuvan dokumentaatiosta mikä käyttäjä sille on tarkoitettu. Joillakin kuvilla (kuten PostgreSQL) on oma käyttäjä — käytä sitä sen sijaan että keksisit oman.

Jos sovelluksesi tarvitsee kirjoittaa tiedostoja (lataukset, lokit), varmista että isäntähakemisto, johon se kirjoittaa, on saman käyttäjän omistama, tai saat oikeusvirheitä.

## 4. Käytä vain-luku-juuritiedostojärjestelmää jos mahdollista

Jos sovelluksesi ei tarvitse kirjoittaa omaan tiedostojärjestelmäänsä, tee se vain-lukuiseksi. Tämä estää hyökkääjää pudottamasta haittaohjelmia tai muokkaamasta sovelluskoodiasi säiliön sisällä:

```yaml
palvelut:
  sovellus:
    kuva: nginx:1.27-alpine
    vain_luku: true
    tmpfs:
      - /var/cache/nginx
      - /var/run
```

`tmpfs`-merkinnot antavat säiliölle kirjoitettavaa muistia asioille joita se todella tarvitsee (välimuisti, PID-tiedostot) ilman levylle kirjoittamista. Jos sovelluksesi tarvitsee kirjoittaa, kiinnitä tietty tilavuus sille polulle sen sijaan että tekisit koko tiedostojärjestelmästä kirjoitettavan.
## 5. Poista Linux-käyttöoikeudet joita et tarvitse

Säiliöt alkavat joukolle Linux-käyttöoikeuksia. Useimmat sovellukset eivät tarvitse niitä lainkaan:

```yaml
palvelut:
  sovellus:
    kuva: sovellukseni:1.0
    pudota_oikeudet:
      - KAIKKI
    lisaa_oikeudet:
      - VERKON_PALVELUPORTTI
```

- `pudota_oikeudet: [KAIKKI]` poistaa kaiken.
- `lisaa_oikeudet` lisää takaisin vain tarvittavat.

Aloita `pudota_oikeudet: [KAIKKI]`, lisää oikeuksia yksi kerrallaan ja testaa.