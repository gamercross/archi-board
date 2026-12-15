'use strict';
// 저장 — 자료 파일(data/shelf.json)을 읽고 쓴다.
const fs = require('node:fs');
const path = require('node:path');

const FILE = process.env.SHELF_FILE || path.join(__dirname, '..', 'data', 'shelf.json');

function load(file = FILE) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function save(shelf, file = FILE) {
  fs.writeFileSync(file, JSON.stringify(shelf, null, 2) + '\n');
}

// 새 회원. 들고 있는 책을 적는 칸을 비워서 만든다.
function newMember(id, name) {
  return {id, name, slots: [null, null, null]};
}

function addMember(shelf, name) {
  const member = newMember(shelf.members.length + 1, name);
  shelf.members.push(member);
  return member;
}

module.exports = {FILE, load, save, newMember, addMember};
