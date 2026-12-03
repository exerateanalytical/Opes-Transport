/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FileCode, Server, Database, CheckCircle, Terminal, Layers } from 'lucide-react';

export const BackendDocsModal: React.FC = () => {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Production Backend Architecture
              </span>
              <span className="text-xs font-mono text-slate-500">Java 21 LTS + Spring Boot 3.3 + PostgreSQL 16</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">Enterprise Java Spring Boot Backend Specification</h1>
          </div>
        </div>
        <p className="text-sm text-slate-600">
          In accordance with TRANSPORT-ERP-SRS-001, the production backend is engineered as a robust modular monolith using Java 21, Spring Boot, Spring Data JPA, Flyway database migrations, and PostgreSQL. Below is the authoritative architecture and maven configuration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">PostgreSQL Schema & Flyway</h3>
          <p className="text-xs text-slate-500">
            Normalized relational schema covering branches, vehicles, routes, trips, bookings, waybills, maintenance records, and general ledger accounts with Flyway versioned migrations.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Modular Domain Services</h3>
          <p className="text-xs text-slate-500">
            7 Bounded Contexts structured into clean package domains (`com.transporterp.organization`, `transport`, `commerce`, `logistics`, `resources`, `finance`, `governance`).
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
            <Terminal className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Docker & Testcontainers</h3>
          <p className="text-xs text-slate-500">
            Containerized deployment with multi-stage Dockerfiles and integration testing backed by PostgreSQL Testcontainers and Maven verification.
          </p>
        </div>
      </div>

      {/* Code snippet example */}
      <div className="bg-slate-900 text-slate-200 rounded-2xl p-6 font-mono text-xs shadow-xl space-y-3 overflow-x-auto">
        <div className="flex justify-between items-center text-slate-400 border-b border-slate-800 pb-3">
          <span>pom.xml (Spring Boot 3.3 + Java 21)</span>
          <span className="text-emerald-400 font-bold">Verified Build Configuration</span>
        </div>
        <pre className="text-slate-300">
{`<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.0</version>
    </parent>
    <groupId>com.transporterp</groupId>
    <artifactId>transport-erp-backend</artifactId>
    <version>1.0.0</version>
    <name>Transport ERP Enterprise Backend</name>
    <properties>
        <java.version>21</java.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
        </dependency>
    </dependencies>
</project>`}
        </pre>
      </div>
    </div>
  );
};
