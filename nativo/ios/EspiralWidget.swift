// Widget de Espiral para iOS 17+ (WidgetKit).
// Punto de partida: aún no compilado en Xcode. Integración en documentacion/WIDGETS-NATIVOS.md.
import SwiftUI
import WidgetKit

// MARK: - Contrato (espejo de src/dominio/instantanea.ts)

struct Instantanea: Codable {
    let version: Int
    let diseno: String
    let apariencia: String
    let jornadas: [Jornada]
}
struct Jornada: Codable {
    struct Proximo: Codable, Identifiable {
        let id, nombre, icono, color, fecha: String
        let dias, centimos: Int
        let importeTexto: String
    }
    struct Marca: Codable { let dia: Int; let colores: [String] }
    let fecha, mes: String
    let pendienteCentimos: Int
    let pendienteTexto: String
    let proximos: [Proximo]
    let marcas: [Marca]
}

enum Buzon {
    static let grupo = "group.app.espiral"
    static let clave = "instantanea"
    static func leer() -> Instantanea? {
        guard let d = UserDefaults(suiteName: grupo)?.data(forKey: clave) else { return nil }
        return try? JSONDecoder().decode(Instantanea.self, from: d)
    }
}

// MARK: - Línea temporal: una entrada por jornada, a medianoche

struct Entrada: TimelineEntry {
    let date: Date
    let jornada: Jornada?
}

struct Proveedor: TimelineProvider {
    func placeholder(in _: Context) -> Entrada { Entrada(date: .now, jornada: nil) }

    func getSnapshot(in _: Context, completion: @escaping (Entrada) -> Void) {
        completion(entradas().first ?? Entrada(date: .now, jornada: nil))
    }

    func getTimeline(in _: Context, completion: @escaping (Timeline<Entrada>) -> Void) {
        let e = entradas()
        completion(Timeline(entries: e.isEmpty ? [Entrada(date: .now, jornada: nil)] : e, policy: .atEnd))
    }

    private func entradas() -> [Entrada] {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "yyyy-MM-dd"
        let hoy = Calendar.current.startOfDay(for: .now)
        return (Buzon.leer()?.jornadas ?? []).compactMap { j in
            guard let d = f.date(from: j.fecha), d >= hoy else { return nil }
            return Entrada(date: d, jornada: j)
        }
    }
}

// MARK: - Vistas

extension Color {
    init(hex: String) {
        let n = UInt64(hex.dropFirst(), radix: 16) ?? 0x5B5650
        self.init(red: Double(n >> 16 & 0xFF) / 255, green: Double(n >> 8 & 0xFF) / 255, blue: Double(n & 0xFF) / 255)
    }
}

struct Fila: View {
    let p: Jornada.Proximo
    private var cuando: String { p.dias == 0 ? "Hoy" : p.dias == 1 ? "Mañana" : "En \(p.dias) días" }
    var body: some View {
        HStack(spacing: 9) {
            // Exporta los logotipos de src/assets/logos al catálogo con el mismo nombre (sin «marca:»).
            ZStack {
                RoundedRectangle(cornerRadius: 8, style: .continuous).fill(Color(hex: p.color))
                Text(p.nombre.prefix(1)).font(.system(size: 14, weight: .semibold)).foregroundStyle(.white)
            }.frame(width: 29, height: 29)
            VStack(alignment: .leading, spacing: 0) {
                Text(p.nombre).font(.system(size: 13.5, weight: .semibold)).lineLimit(1)
                Text(cuando).font(.system(size: 12)).foregroundStyle(.secondary)
            }
            Spacer(minLength: 4)
            Text(p.importeTexto).font(.system(size: 13, weight: .semibold)).monospacedDigit()
        }
    }
}

struct Minicalendario: View {
    let j: Jornada
    var body: some View {
        let partes = j.fecha.split(separator: "-").compactMap { Int($0) }
        let cal = Calendar(identifier: .gregorian)
        let primero = cal.date(from: DateComponents(year: partes[0], month: partes[1], day: 1))!
        let hueco = (cal.component(.weekday, from: primero) + 5) % 7
        let dias = cal.range(of: .day, in: .month, for: primero)!.count
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 0), count: 7), spacing: 2) {
            ForEach(0..<(hueco + dias), id: \.self) { i in
                let d = i - hueco + 1
                VStack(spacing: 1) {
                    Text(d > 0 ? "\(d)" : " ").font(.system(size: 11, weight: d == partes[2] ? .bold : .medium))
                        .frame(width: 18, height: 18)
                        .background(Circle().fill(d == partes[2] ? Color(hex: "#CF3A24") : .clear))
                        .foregroundStyle(d == partes[2] ? .white : d < partes[2] ? .secondary : .primary)
                    HStack(spacing: 2) {
                        ForEach(Array((j.marcas.first { $0.dia == d }?.colores ?? []).prefix(3).enumerated()), id: \.offset) { _, c in
                            Circle().fill(Color(hex: c)).frame(width: 4, height: 4)
                        }
                    }.frame(height: 4)
                }
            }
        }
    }
}

struct VistaEspiral: View {
    @Environment(\.widgetFamily) private var familia
    let entrada: Entrada

    var body: some View {
        Group {
            if let j = entrada.jornada {
                switch familia {
                case .systemMedium:
                    HStack(alignment: .top, spacing: 16) { importe(j); lista(j) }
                case .systemLarge:
                    VStack(alignment: .leading, spacing: 8) { importe(j); Minicalendario(j: j); Divider(); lista(j) }
                default:
                    VStack(alignment: .leading) { importe(j); Spacer(); if let p = j.proximos.first { Fila(p: p) } }
                }
            } else {
                Text("Abre Espiral para ver tus próximos cargos.").font(.footnote).foregroundStyle(.secondary)
            }
        }
        .widgetURL(URL(string: "espiral://calendario"))
        .containerBackground(for: .widget) { Color("Papel") }
    }

    private func importe(_ j: Jornada) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("Queda este mes").font(.system(size: 13, weight: .medium)).foregroundStyle(.secondary)
            Text(j.pendienteTexto).font(.system(size: 28, weight: .bold)).tracking(-1).minimumScaleFactor(0.6).lineLimit(1)
                .contentTransition(.numericText())
        }
    }
    private func lista(_ j: Jornada) -> some View {
        VStack(spacing: 8) { ForEach(j.proximos) { Fila(p: $0) } }
    }
}

@main
struct EspiralWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "EspiralWidget", provider: Proveedor()) { VistaEspiral(entrada: $0) }
            .configurationDisplayName("Espiral")
            .description("Lo que te queda por pagar este mes y tus próximos cargos.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}
