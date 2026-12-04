#if canImport(UIKit) && canImport(PencilKit)
internal import Foundation
internal import PencilKit
internal import UIKit

@MainActor
final class PencilKitSignatureController: UIViewController, PKCanvasViewDelegate, UIAdaptivePresentationControllerDelegate {
  private let canvasView = PKCanvasView()
  private let hintLabel = UILabel()
  private let doneButton = UIBarButtonItem()
  private var selectedColor: UIColor = UIColor(red: 0.08, green: 0.14, blue: 0.32, alpha: 1.0)
  private var swatchButtons: [UIButton] = []
  private var onFinish: ((String?) -> Void)?
  private let promptTitle: String

  private let inkPresets: [(name: String, color: UIColor)] = [
    ("Navy", UIColor(red: 0.08, green: 0.14, blue: 0.32, alpha: 1.0)),
    ("Black", UIColor(red: 0.09, green: 0.09, blue: 0.11, alpha: 1.0)),
    ("Blue", UIColor(red: 0.14, green: 0.38, blue: 0.92, alpha: 1.0)),
  ]

  init(title: String, onFinish: @escaping (String?) -> Void) {
    self.promptTitle = title
    self.onFinish = onFinish
    super.init(nibName: nil, bundle: nil)
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("init(coder:) has not been implemented")
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = .systemGroupedBackground
    title = promptTitle

    navigationItem.leftBarButtonItem = UIBarButtonItem(
      barButtonSystemItem: .cancel,
      target: self,
      action: #selector(handleCancel)
    )

    doneButton.title = "Use Signature"
    doneButton.style = .done
    doneButton.target = self
    doneButton.action = #selector(handleDone)
    doneButton.isEnabled = false
    navigationItem.rightBarButtonItem = doneButton

    let card = UIView()
    card.translatesAutoresizingMaskIntoConstraints = false
    card.backgroundColor = .white
    card.layer.cornerRadius = 16
    card.layer.borderWidth = 1
    card.layer.borderColor = UIColor.separator.cgColor
    card.clipsToBounds = true
    view.addSubview(card)

    canvasView.translatesAutoresizingMaskIntoConstraints = false
    canvasView.backgroundColor = .clear
    canvasView.isOpaque = false
    canvasView.drawingPolicy = .anyInput
    canvasView.delegate = self
    canvasView.overrideUserInterfaceStyle = .light
    applyInkTool()
    card.addSubview(canvasView)

    let baseline = UIView()
    baseline.translatesAutoresizingMaskIntoConstraints = false
    baseline.backgroundColor = UIColor(white: 0.85, alpha: 1.0)
    baseline.isUserInteractionEnabled = false
    card.addSubview(baseline)

    hintLabel.translatesAutoresizingMaskIntoConstraints = false
    hintLabel.text = "Sign above the line with finger or Apple Pencil"
    hintLabel.font = .systemFont(ofSize: 13, weight: .medium)
    hintLabel.textColor = .secondaryLabel
    hintLabel.textAlignment = .center
    hintLabel.isUserInteractionEnabled = false
    card.addSubview(hintLabel)

    let controlsRow = UIStackView()
    controlsRow.translatesAutoresizingMaskIntoConstraints = false
    controlsRow.axis = .horizontal
    controlsRow.alignment = .center
    controlsRow.distribution = .equalSpacing
    view.addSubview(controlsRow)

    let swatchStack = UIStackView()
    swatchStack.axis = .horizontal
    swatchStack.spacing = 12
    swatchStack.alignment = .center

    for (index, preset) in inkPresets.enumerated() {
      let button = UIButton(type: .system)
      button.tag = index
      button.backgroundColor = preset.color
      button.layer.cornerRadius = 16
      button.layer.borderWidth = index == 0 ? 3 : 1
      button.layer.borderColor = index == 0 ? UIColor.systemBlue.cgColor : UIColor.separator.cgColor
      button.translatesAutoresizingMaskIntoConstraints = false
      NSLayoutConstraint.activate([
        button.widthAnchor.constraint(equalToConstant: 32),
        button.heightAnchor.constraint(equalToConstant: 32),
      ])
      button.addTarget(self, action: #selector(handleSelectInk(_:)), for: .touchUpInside)
      swatchButtons.append(button)
      swatchStack.addArrangedSubview(button)
    }

    let clearButton = UIButton(type: .system)
    clearButton.setTitle("Clear", for: .normal)
    clearButton.titleLabel?.font = .systemFont(ofSize: 15, weight: .semibold)
    clearButton.setTitleColor(.systemRed, for: .normal)
    clearButton.addTarget(self, action: #selector(handleClear), for: .touchUpInside)

    controlsRow.addArrangedSubview(swatchStack)
    controlsRow.addArrangedSubview(clearButton)

    NSLayoutConstraint.activate([
      card.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 20),
      card.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor, constant: 16),
      card.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor, constant: -16),
      card.heightAnchor.constraint(equalToConstant: 260),

      canvasView.topAnchor.constraint(equalTo: card.topAnchor),
      canvasView.leadingAnchor.constraint(equalTo: card.leadingAnchor),
      canvasView.trailingAnchor.constraint(equalTo: card.trailingAnchor),
      canvasView.bottomAnchor.constraint(equalTo: card.bottomAnchor),

      baseline.leadingAnchor.constraint(equalTo: card.leadingAnchor, constant: 24),
      baseline.trailingAnchor.constraint(equalTo: card.trailingAnchor, constant: -24),
      baseline.bottomAnchor.constraint(equalTo: card.bottomAnchor, constant: -52),
      baseline.heightAnchor.constraint(equalToConstant: 1),

      hintLabel.leadingAnchor.constraint(equalTo: card.leadingAnchor, constant: 16),
      hintLabel.trailingAnchor.constraint(equalTo: card.trailingAnchor, constant: -16),
      hintLabel.topAnchor.constraint(equalTo: baseline.bottomAnchor, constant: 10),

      controlsRow.topAnchor.constraint(equalTo: card.bottomAnchor, constant: 16),
      controlsRow.leadingAnchor.constraint(equalTo: card.leadingAnchor, constant: 4),
      controlsRow.trailingAnchor.constraint(equalTo: card.trailingAnchor, constant: -4),
    ])
  }

  private func applyInkTool() {
    canvasView.tool = PKInkingTool(.pen, color: selectedColor, width: 4.5)
  }

  func canvasViewDrawingDidChange(_ canvasView: PKCanvasView) {
    let hasStrokes = !canvasView.drawing.strokes.isEmpty
    doneButton.isEnabled = hasStrokes
    hintLabel.isHidden = hasStrokes
  }

  @objc private func handleSelectInk(_ sender: UIButton) {
    let index = sender.tag
    guard index >= 0 && index < inkPresets.count else { return }
    selectedColor = inkPresets[index].color
    applyInkTool()
    for (i, button) in swatchButtons.enumerated() {
      button.layer.borderWidth = i == index ? 3 : 1
      button.layer.borderColor = i == index ? UIColor.systemBlue.cgColor : UIColor.separator.cgColor
    }
  }

  @objc private func handleClear() {
    canvasView.drawing = PKDrawing()
    doneButton.isEnabled = false
    hintLabel.isHidden = false
  }

  @objc private func handleCancel() {
    finish(with: nil)
  }

  @objc private func handleDone() {
    let drawing = canvasView.drawing
    guard !drawing.strokes.isEmpty else {
      finish(with: nil)
      return
    }
    let bounds = drawing.bounds.insetBy(dx: -16, dy: -16)
    let image = drawing.image(from: bounds, scale: 3.0)
    let base64 = image.pngData()?.base64EncodedString()
    finish(with: base64)
  }

  func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
    let callback = onFinish
    onFinish = nil
    callback?(nil)
  }

  private func finish(with base64: String?) {
    let callback = onFinish
    onFinish = nil
    dismiss(animated: true) {
      callback?(base64)
    }
  }
}
#endif
