"use client";

import { useEffect, useState } from "react";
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
  /** null = бүх компани */
  const [company, setCompany] = useState<string | null>(null);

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

  const search = query.trim().toLowerCase();
  const matches = (people ?? []).filter(
    (person) =>
      (company === null || person.company === company) &&
      (person.name.toLowerCase().includes(search) ||
        person.email.toLowerCase().includes(search)),
  );

  return (
    <Modal title="Хамт олны мод чимэх" onClose={onClose}>
      <input
        className={styles.search}
        type="search"
        placeholder="Нэр эсвэл имэйлээр хайх"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {companies.length > 1 && (
        <div className={styles.chips} role="group" aria-label="Компаниар шүүх">
          <button
            type="button"
            aria-pressed={company === null}
            onClick={() => setCompany(null)}
          >
            Бүгд
          </button>
          {companies.map(([name, count]) => (
            <button
              key={name}
              type="button"
              aria-pressed={company === name}
              onClick={() => setCompany(name)}
            >
              {name} <small>{count}</small>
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
