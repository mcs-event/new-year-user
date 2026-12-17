"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import PixelIcon from "@/components/city/PixelIcon";
import type { PortalSession } from "@/lib/session";
import { errorMessage, fetchPeople } from "../api";
import type { Person } from "../types";
import Modal from "./Modal";
import styles from "../deco-tree.module.css";

/** Хамт олны модыг компаниар шүүж, нэр эсвэл имэйлээр хайж очих */
export default function PeopleDialog({
  session,
  onClose,
  onPick,
}: {
  session: PortalSession;
  onClose: () => void;
  onPick: (ownerId: string) => void;
}) {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  /** Хоосон = бүх компани */
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [filterOpen, setFilterOpen] = useState(false);
  const menuId = useId();
  const filterRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Dropdown-оос гадуур дарахад хаагдана
  useEffect(() => {
    if (!filterOpen) return;
    function closeOutside(event: PointerEvent) {
      if (!filterRef.current?.contains(event.target as Node))
        setFilterOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [filterOpen]);

  // Esc: эхлээд dropdown-ыг л хаана. preventDefault-гүй бол <dialog> өөрөө хаагдана
  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !filterOpen) return;
    event.preventDefault();
    setFilterOpen(false);
    toggleRef.current?.focus();
  }

  /** Олныг зэрэг сонгоно: dropdown нээлттэй хэвээр, дахин дарвал сонголтоос хасна */
  function toggleCompany(name: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  useEffect(() => {
    let active = true;
    fetchPeople(session)
      .then((result) => {
        if (active) setPeople(result);
      })
      .catch((reason) => {
        if (active) setError(errorMessage(reason));
      });
    return () => {
      active = false;
    };
  }, [session]);

  // Компаниуд хүний тоогоороо, олон хүнтэй нь эхэнд
  const companyCounts = new Map<string, number>();
  for (const person of people ?? []) {
    if (person.company)
      companyCounts.set(
        person.company,
        (companyCounts.get(person.company) ?? 0) + 1,
      );
  }
  const companies = [...companyCounts].sort(
    (left, right) => right[1] - left[1],
  );

  // Товч дээр одоо харагдаж буй компаниуд: "Бүх компани" → "TPG" → "TPG +2"
  const selectedNames = companies
    .map(([name]) => name)
    .filter((name) => selected.has(name));
  const filterLabel =
    selectedNames.length === 0
      ? "Бүх компани"
      : selectedNames.length === 1
        ? selectedNames[0]
        : `${selectedNames[0]} +${selectedNames.length - 1}`;

  const search = query.trim().toLowerCase();
  const matches = (people ?? []).filter(
    (person) =>
      (selected.size === 0 ||
        (person.company !== null && selected.has(person.company))) &&
      (person.name.toLowerCase().includes(search) ||
        person.email.toLowerCase().includes(search)),
  );

  return (
    <Modal title="Хамт олны мод чимэглэх" onClose={onClose}>
      <div className={styles.searchRow}>
        <input
          className={styles.search}
          type="search"
          placeholder="Нэр эсвэл имэйлээр хайх"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {companies.length > 1 && (
          <div
            ref={filterRef}
            className={styles.filter}
            onKeyDown={closeOnEscape}
          >
            <button
              ref={toggleRef}
              type="button"
              className={styles.filterToggle}
              aria-label={`Компаниар шүүх: ${selectedNames.join(", ") || "Бүгд"}`}
              aria-expanded={filterOpen}
              aria-controls={menuId}
              data-active={selectedNames.length ? "" : undefined}
              onClick={() => setFilterOpen((open) => !open)}
            >
              {filterLabel}
              <PixelIcon name={filterOpen ? "up" : "down"} size={12} />
            </button>
            {filterOpen && (
              <div
                id={menuId}
                className={styles.filterMenu}
                role="group"
                aria-label="Компаниар шүүх"
              >
                <label>
                  <input
                    type="checkbox"
                    checked={selected.size === 0}
                    onChange={() => setSelected(new Set())}
                  />
                  <span className={styles.checkBox} aria-hidden="true">
                    <PixelIcon name="check" size={12} />
                  </span>
                  Бүгд
                </label>
                <hr />
                {companies.map(([name]) => (
                  <label key={name}>
                    <input
                      type="checkbox"
                      checked={selected.has(name)}
                      onChange={() => toggleCompany(name)}
                    />
                    <span className={styles.checkBox} aria-hidden="true">
                      <PixelIcon name="check" size={12} />
                    </span>
                    {name}
                  </label>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <div className={styles.peopleBody}>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        {!people && !error && (
          <ul className={styles.people} role="status" aria-label="Уншиж байна">
            {Array.from({ length: 5 }, (_, index) => (
              <li
                key={index}
                className={`${styles.skeleton} ${styles.skeletonRow}`}
              />
            ))}
          </ul>
        )}
        <ul className={styles.people}>
          {matches.map((person) => (
            <li key={person.id}>
              <button type="button" onClick={() => onPick(person.id)}>
                <span aria-hidden="true">{Array.from(person.name)[0]}</span>
                <div className={styles.person}>
                  <strong>{person.name}</strong>
                  <small>{person.email}</small>
                </div>
                {person.company && (
                  <em className={styles.companyBadge}>{person.company}</em>
                )}
              </button>
            </li>
          ))}
        </ul>
        {people && matches.length === 0 && (
          <p className={styles.hint}>Олдсонгүй.</p>
        )}
      </div>
    </Modal>
  );
}
