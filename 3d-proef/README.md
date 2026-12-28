# Interactieve 3D-homepage — test, 28 december 2026

**Beslissing:** deze testpagina staat naast de bestaande site; geen overschakeling zonder Dieters beslissing. Homepage bevat uitsluitend één extra doorklik. V21 en zijn v20-rollback blijven ongewijzigd.

- De opbouw verifieert de exacte SHA-256 van v21 (331281e3…c830); eerst de lokale workshopkopie, anders het reeds publieke, vastgepinde GitHub-bestand. Bij mismatch verschijnt de gewone portfolio als veilige terugweg.
- Eén Three.js-renderer en één wereld. Het eikenhouten display bevat drie originele STL-bestanden uit de publieke galerij (Mandje Hexadiagonaal, BuckConverterCase, BatteryLidMini). De kleuren zijn illustratief; de echte foto’s zijn rechtstreeks te openen. De modellen worden alleen visueel geschaald, niet inhoudelijk gewijzigd.
- Bestaande animatie en bediening blijven intact; nieuwe selectie, modelrotatie, foto-overlay, camera-instelling en gewone 2D-galerij.
- Tests: bronpin/afwijzing inclusief oude v20-kopie, echte binaire STL’s en 23652/57636/95676 vertices, zelfde scène, selectie en rotatie, foto-dialog en desktop/portrait cameraprojectie. Cloudbrowser: daadwerkelijke doorklik en bronopbouw bewezen; WebGL-context ontbreekt daar, dus visuele 3D-weergave en echte iPhone-interactie zijn nog niet geverifieerd. Test op Dieters eigen toestel vóór een overstap.
- Terugval: verwijder uitsluitend de link in de homepage; originele workshop en portfolio blijven bereikbaar. Dit is een openbare proeflink met noindex, geen volledige productieomschakeling.
