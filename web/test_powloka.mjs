// Testy symulatora terminala i gita: node --test test_powloka.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { Powloka } from "./aplikacja/js/widzety/powloka.js";

const zrob = (powloka, ...linie) => linie.map((linia) => powloka.wykonaj(linia)).at(-1);

test("poruszanie się po katalogach i potoki", () => {
  const p = new Powloka({ "/home/uczen/a/log.txt": "x ERROR\ny\nz ERROR\n", "/home/uczen/a/.ukryty": "" });
  assert.equal(zrob(p, "pwd").wyjscie, "/home/uczen");
  assert.equal(zrob(p, "cd a", "ls").wyjscie, "log.txt");
  assert.equal(zrob(p, "ls -a").wyjscie, ".ukryty\nlog.txt");
  assert.equal(zrob(p, "grep ERROR log.txt | wc -l").wyjscie, "2");
  assert.equal(zrob(p, "mkdir w", "grep ERROR log.txt > w/b.txt", "cat w/b.txt").wyjscie, "x ERROR\nz ERROR");
  assert.equal(zrob(p, 'echo "a  b" >> w/b.txt', "tail -n 1 w/b.txt").wyjscie, "a  b");
  assert.equal(zrob(p, "head -n 1 log.txt").wyjscie, "x ERROR");
  assert.equal(zrob(p, "cd ../..", "pwd").wyjscie, "/home");
});

test("błędy są komunikatami, a nie wyjątkami", () => {
  const p = new Powloka({ "/home/uczen/k": null });
  for (const linia of ["cat brak", "cd brak", "rm k", "mkdir k", "foo", "echo x >", "| wc", "git status", 'echo "x', "grep [ x", "touch brak/x", "a && b", "cat k", "mv k", "git", "rm -r /home"]) {
    assert.equal(p.wykonaj(linia).blad, true, linia);
  }
});

test("git: commit, gałąź, fast-forward", () => {
  const p = new Powloka({}, "/r");
  zrob(p, "git init", "echo a > f", "git add f");
  assert.match(zrob(p, "git status").wyjscie, /nowy plik: f/);
  assert.equal(zrob(p, 'git commit -m "raz"').blad, false);
  assert.equal(zrob(p, 'git commit -m "pusty"').blad, true);
  zrob(p, "git switch -c b", "echo b >> f", 'git commit -am "dwa"', "git switch main");
  assert.equal(zrob(p, "cat f").wyjscie, "a");
  assert.match(zrob(p, "git merge b").wyjscie, /fast-forward/);
  assert.equal(zrob(p, "cat f").wyjscie, "a\nb");
  assert.match(zrob(p, "git log --oneline").wyjscie, /HEAD -> main.* dwa\n.* raz$/);
});

test("git: scalanie z konfliktem i bez", () => {
  const p = new Powloka({}, "/r");
  zrob(p, "git init", "echo a > f", "git add .", 'git commit -m "0"', "git switch -c b", "echo b > f", "echo n > nowy", "git add .", 'git commit -m "b"', "git switch main");
  assert.equal(p.pliki.has("/r/nowy"), false);
  zrob(p, "echo c > f", "git add f", 'git commit -m "c"');
  assert.match(zrob(p, "git merge b").wyjscie, /KONFLIKT w pliku f/);
  assert.match(zrob(p, "cat f").wyjscie, /<<<<<<< HEAD\nc\n=======\nb\n>>>>>>> b/);
  zrob(p, "git add f");
  assert.equal(zrob(p, 'git commit -m "x"').blad, true);
  assert.equal(zrob(p, "echo bc > f", "git add f", 'git commit -m "scal"').blad, false);
  assert.equal(p.repo.commity[p.repo.kolejnosc.at(-1)].rodzice.length, 2);
  assert.equal(zrob(p, "cat nowy").wyjscie, "n");
  assert.match(zrob(p, "git status").wyjscie, /katalog czysty/);
  assert.match(zrob(p, "git merge b").wyjscie, /aktualne/);
});

test("git: diff i restore, ochrona niezapisanych zmian", () => {
  const p = new Powloka({}, "/r");
  zrob(p, "git init", "echo a > f", "git add .", 'git commit -m "0"', "git branch b", "echo z >> f");
  assert.match(zrob(p, "git diff").wyjscie, /^--- a\/f\n\+\+\+ b\/f\n a\n\+z$/);
  assert.equal(zrob(p, "git switch b").blad, true);
  zrob(p, "git restore f");
  assert.equal(zrob(p, "cat f").wyjscie, "a");
  assert.equal(zrob(p, "git switch b").blad, false);
});
