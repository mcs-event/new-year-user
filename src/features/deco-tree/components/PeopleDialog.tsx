"use client";

import { useEffect, useId, useState } from "react";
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
  const chipsId = useId();

  /** Олныг зэрэг сонгоно: самбар нээлттэй хэвээр, дахин дарвал сонголтоос хасна */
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
    <Modal title="Хамт олны мод чимэх" onClose={onClose}>
      <div className={styles.searchRow}>
        <input
          className={styles.search}
          type="search"
          placeholder="Нэр эсвэл имэйлээр хайх"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {companies.length > 1 && (
          <button
            type="button"
            className={styles.filterToggle}
            aria-label={`Компаниар шүүх: ${selectedNames.join(", ") || "Бүгд"}`}
            aria-expanded={filterOpen}
            aria-controls={chipsId}
            data-active={selectedNames.length ? "" : undefined}
            onClick={() => setFilterOpen((open) => !open)}
          >
            {filterLabel}
            <PixelIcon name={filterOpen ? "up" : "down"} size={12} />
          </button>
        )}
      </div>
      {companies.length > 1 && filterOpen && (
        <div
          id={chipsId}
          className={styles.chips}
          role="group"
          aria-label="Компаниар шүүх"
        >
          <button
            type="button"
            aria-pressed={selected.size === 0}
            onClick={() => setSelected(new Set())}
          >
            Бүгд
          </button>
          {companies.map(([name]) => (
            <button
              key={name}
              type="button"
              aria-pressed={selected.has(name)}
              onClick={() => toggleCompany(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}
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
    </Modal>
  );
}
